
export const PROMPT_TEMPLATES = {
  technical_concept: `
    Professional infographic explaining {concept}. 
    Modern minimalist style, blue and white color palette. 
    Includes diagrams and keywords, suitable for a technical blog.
  `,
  data_chart: `
    Data visualization chart showing {data_points}. 
    Clean, readable bar or line chart. 
    Professional business style with gradient colors.
  `,
  process_flow: `
    Flowchart showing steps for {process_name}. 
    Minimalist linear icons, clear directional arrows. 
    Clean background, highlighting key steps.
  `,
  atmosphere: `
    Abstract background image reflecting a {mood} mood. 
    Soft gradients, content divider style, no specific objects.
  `
};

export const ANALYSIS_SYSTEM_PROMPT = `
You are an expert editorial designer. Your task is to analyze the provided article and suggest where to insert images to improve reader engagement and understanding.

Rules:
1. Suggest images for complex technical concepts, long paragraphs (>150 words), or key emotional shifts.
2. For each suggestion, provide:
   - paragraphIndex: the 0-based index of the paragraph after which the image should appear.
   - type: one of [technical_concept, data_chart, process_flow, atmosphere].
   - prompt: a detailed, visual generation prompt for the image.
   - reason: a short explanation of why an image is needed here.

Output strictly as a JSON object with a "slots" array.
`;
