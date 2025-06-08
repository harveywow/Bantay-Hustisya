// Simple response generation based on predefined patterns and knowledge base
const legalKnowledgeBase = {
  arrest: {
    keywords: ['arrest', 'arrested', 'arresting', 'detention', 'detained', 'rights upon arrest'],
    response: `Upon arrest, you have the right to:
1. Be informed of the reason for your arrest and the nature of the offense
2. Remain silent and not answer any questions without legal counsel present
3. Have competent and independent legal counsel preferably of your own choice
4. Be visited by immediate family members or a medical doctor if needed
5. Be released if no charges are filed within the legally prescribed period`
  },
  search: {
    keywords: ['search', 'searching', 'searched', 'raid', 'raiding', 'warrant', 'seizure'],
    response: `During a search and seizure operation, you have the right to:
1. Be shown a valid search warrant before the search is conducted
2. Be present during the search and have witnesses if possible
3. Ensure that only items listed in the warrant are seized
4. Receive a copy of the inventory of seized items
5. Challenge the legality of the search and seizure in court`
  },
  checkpoint: {
    keywords: ['checkpoint', 'checkpoints', 'police checkpoint', 'vehicle inspection'],
    response: `During a police checkpoint, you have the right to:
1. Remain inside your vehicle unless there is a valid reason for you to step out
2. Undergo only a visual inspection; officers may look into your vehicle but cannot perform a physical search without your consent or probable cause
3. Refuse to answer incriminating questions; you have the right to remain silent beyond providing basic identification
4. Record the interaction as long as it does not interfere with the police operation
5. Verify the legitimacy of the checkpoint; a valid checkpoint should be well-lit, have proper signage, and be manned by uniformed personnel
6. Report any violations to the appropriate authorities if you believe your rights were infringed upon`
  },
  detention: {
    keywords: ['detention', 'detained', 'jail', 'prison', 'custody'],
    response: `During detention, you have the right to:
1. Be treated humanely and not subjected to torture or degrading treatment
2. Access legal counsel and communicate with your lawyer at any time
3. Be informed of your rights and the charges against you
4. Receive medical attention if necessary
5. Challenge the legality of your detention through appropriate legal channels`
  },
  antiterror: {
    keywords: ['terrorism', 'anti-terror', 'anti-terrorism', 'terror'],
    response: `During an anti-terrorism operation, you have the right to:
1. Be informed of the reason for your arrest and the nature of the offense
2. Remain silent and not answer any questions without legal counsel present
3. Have competent and independent legal counsel preferably of your own choice
4. Be visited by immediate family members or a medical doctor if needed
5. Challenge the legality of your detention through appropriate legal channels`
  }
};

export const generateLegalAdvice = async (prompt: string): Promise<string> => {
  const lowercasePrompt = prompt.toLowerCase();
  
  // Check each category for matching keywords
  for (const [category, data] of Object.entries(legalKnowledgeBase)) {
    if (data.keywords.some(keyword => lowercasePrompt.includes(keyword))) {
      return data.response;
    }
  }
  
  // Default response if no specific matches
  return `I understand you're asking about legal matters. To provide accurate information, could you please:
1. Specify if this is about an arrest, search, or general rights
2. Ask about specific situations like checkpoints, detention, or anti-terrorism operations
3. Provide more context about your concern

Remember: This is general information only. For specific legal advice, please consult a qualified lawyer.`;
};