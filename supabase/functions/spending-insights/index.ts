import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { payments } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Calculate spending statistics for the AI
    const totalSpending = payments.reduce((sum: number, p: any) => sum + p.amount, 0);
    const categoryTotals: Record<string, number> = {};
    const methodTotals: Record<string, number> = {};
    
    payments.forEach((p: any) => {
      categoryTotals[p.category] = (categoryTotals[p.category] || 0) + p.amount;
      methodTotals[p.paymentMethod] = (methodTotals[p.paymentMethod] || 0) + p.amount;
    });

    const topCategories = Object.entries(categoryTotals)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 5);

    const avgTransaction = totalSpending / payments.length;

    const spendingData = `
Spending Summary:
- Total Spending: ₹${totalSpending.toLocaleString()}
- Number of Transactions: ${payments.length}
- Average Transaction: ₹${Math.round(avgTransaction).toLocaleString()}

Top Spending Categories:
${topCategories.map(([cat, amt]) => `- ${cat}: ₹${(amt as number).toLocaleString()} (${((amt as number) / totalSpending * 100).toFixed(1)}%)`).join('\n')}

Payment Methods Used:
${Object.entries(methodTotals).map(([method, amt]) => `- ${method}: ₹${(amt as number).toLocaleString()}`).join('\n')}

Recent Transactions (last 10):
${payments.slice(0, 10).map((p: any) => `- ${p.date}: ${p.category} - ₹${p.amount} (${p.paymentMethod})`).join('\n')}
    `;

    console.log("Sending spending data to AI for analysis");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { 
            role: "system", 
            content: `You are a personal finance advisor AI. Analyze the user's spending data and provide:
1. 3-4 key insights about their spending patterns
2. 2-3 actionable recommendations to save money
3. Any concerning patterns or areas for improvement

Be specific, use the actual numbers provided, and keep your response concise and actionable.
Format your response with clear sections using markdown headers (## for sections).
Use bullet points for insights and recommendations.
Keep the total response under 300 words.` 
          },
          { 
            role: "user", 
            content: `Please analyze my spending data and provide insights:\n\n${spendingData}` 
          },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const insights = data.choices?.[0]?.message?.content;

    console.log("Successfully generated spending insights");

    return new Response(JSON.stringify({ insights }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in spending-insights function:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
