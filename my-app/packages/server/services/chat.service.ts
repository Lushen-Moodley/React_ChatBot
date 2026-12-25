import OpenAI from "openai";
import { conversationRepository } from "../resporitories/conversation.respository";

const client =new OpenAI({
   apiKey:process.env.OpenAI_API_KEY
})

type chatResponse={
    id:string,
    message:string
}

export const chatService = {
    async sendMessage(prompt:string,conversationId:string):Promise<chatResponse>{
           const response= await client.responses.create({
            model:'gpt-4o-mini',
            input:prompt,
            temperature:0.2,
            max_output_tokens:200,
            previous_response_id:conversationRepository.getLastResponseId(conversationId),
        });

        conversationRepository.setLastResponseId(conversationId,response.id);

        return {
            id:response.id,
            message:response.output_text
        };

    }
}