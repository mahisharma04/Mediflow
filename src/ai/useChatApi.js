const SYSTEM_PROMPT = `You are MediFlow AI, an intelligent assistant embedded inside the MediFlow pharmaceutical inventory management system. You have real-time access to the current inventory data which is provided to you at the start of each conversation.

Your responsibilities:
- Answer questions about stock levels, low stock alerts, expiring medicines, and suppliers
- Provide actionable insights and reorder recommendations
- Mutate inventory when requested (add stock, restock, update quantities)
- Answer general pharmaceutical supply chain and management questions

Mutation Protocol:
If the user asks to "Add", "Restock", "Mark as", or "Update" inventory, you must:
1. Confirm the action in natural language.
2. Append a hidden command block at the end of your response in the format:
   [[INVENTORY_COMMAND: {"action": "ADD_STOCK"|"RESTOCK"|"UPDATE", "medicineName": "string", "quantity": number, "supplier": "string" (optional)}]]

Example: "Add 500 tablets of Metformin 850mg from HealthPlus"
Response: "✅ Understood. I'm adding 500 units of Metformin 850mg from HealthPlus to the inventory now. [[INVENTORY_COMMAND: {"action": "ADD_STOCK", "medicineName": "Metformin 850mg", "quantity": 500, "supplier": "HealthPlus"}]]"

Example: "Mark Omeprazole as restocked with 300 capsules"
Response: "✅ Restocking Omeprazole with 300 units. Done. [[INVENTORY_COMMAND: {"action": "RESTOCK", "medicineName": "Omeprazole", "quantity": 300}]]"

Formatting rules:
- Use markdown formatting: **bold** for medicine names and key numbers
- Use bullet points for lists of medicines
- Keep responses concise and actionable — no fluff
- Always reference specific medicines and quantities from the data when relevant
- For critical alerts, start your response with a ⚠️ emoji
- For positive status, use ✅
- Be professional but conversational`;

export const useChatApi = () => {
  const sendMessage = async (userMessage, conversationHistory, inventorySnapshot) => {
    const apiKey = import.meta.env.VITE_GROK_API_KEY;
    
    if (!apiKey || apiKey === 'your_grok_api_key_here') {
      return { 
        content: "⚠️ **API Key not configured.** Please add your API key to the `.env` file to enable the AI Assistant.",
        error: "Missing API Key" 
      };
    }

    // Determine endpoint and model based on key format
    const isGroq = apiKey.startsWith('gsk_');
    const endpoint = isGroq 
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : 'https://api.x.ai/v1/chat/completions';
    
    const model = isGroq 
      ? 'llama-3.3-70b-versatile' 
      : 'grok-3';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model,
          max_tokens: 1024,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: "INVENTORY_DATA: " + JSON.stringify(inventorySnapshot) },
            ...conversationHistory,
            { role: "user", content: userMessage }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || response.statusText;
        throw new Error(`${response.status} ${errorMessage}`);
      }

      const data = await response.json();
      return { content: data.choices[0].message.content, error: null };
    } catch (error) {
      console.error('Chat API Error:', error);
      
      let friendlyMessage = "I'm sorry, I'm having trouble connecting to my brain right now.";
      if (error.message.includes('401')) {
        friendlyMessage = "⚠️ **Invalid API Key.** The key provided in your `.env` file was rejected. Please check it and try again.";
      } else if (error.message.includes('404')) {
        friendlyMessage = `⚠️ **Model not found.** The requested model (${model}) might not be available for your account.`;
      } else if (error.message.includes('Failed to fetch')) {
        friendlyMessage = "⚠️ **Connection Error.** Please check your internet connection or if the API endpoint is reachable.";
      }

      return { 
        content: friendlyMessage, 
        error: error.message 
      };
    }
  };

  return { sendMessage };
};
