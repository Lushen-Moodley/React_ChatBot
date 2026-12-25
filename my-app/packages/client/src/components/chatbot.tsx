import { useForm } from 'react-hook-form';
import { Button } from './ui/button';
import {
   useRef,
   type KeyboardEvent,
   type FormEvent,
   useState,
   useEffect,
} from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

type FormData = {
   prompt: string;
};

type chatResponse = {
   message: string;
};

type Message = {
   content: string;
   role: 'user' | 'bot';
};

const Chatbot = () => {
   const [messages, setMessages] = useState<Message[]>([]);
   const [isBotTyping, setIsBotTyping] = useState(false);
   const formRef = useRef<HTMLFormElement | null>(null);
   const conversationId = useRef<string | null>(null);

   useEffect(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
   }, [messages]);

   const { register, handleSubmit, reset, formState } = useForm<FormData>({
      mode: 'onChange',
      defaultValues: {
         prompt: '',
      },
   });

   const onSubmit = async ({ prompt }: FormData) => {
      setMessages((prev) => [...prev, { content: prompt, role: 'user' }]);

      setIsBotTyping(true);

      try {
         if (!conversationId.current) {
            conversationId.current = crypto.randomUUID();
         }

         const { data } = await axios.post<chatResponse>('/api/chat', {
            prompt,
            conversationId: conversationId.current,
         });

         setMessages((prev) => [
            ...prev,
            { content: data.message, role: 'bot' },
         ]);

         reset();
      } catch (error) {
         console.error('Failed to send message:', error);

         setMessages((prev) => [
            ...prev,
            {
               content: 'Sorry, something went wrong. Please try again.',
               role: 'bot',
            },
         ]);
      } finally {
         setIsBotTyping(false);
      }
   };

   const submitForm = (e: FormEvent<HTMLFormElement>) => {
      void handleSubmit(onSubmit)(e);
   };

   const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
         e.preventDefault();

         if (!formState.isSubmitting) {
            void handleSubmit(onSubmit)();
         }
      }
   };

   return (
      <div>
         <div className="flex flex-col gap-3 mb-10">
            {messages.map((message, index) => (
               <p
                  key={index}
                  className={`px-3 py-1 rounded-xl ${
                     message.role === 'user'
                        ? 'bg-blue-600 text-white self-end'
                        : 'bg-gray-100 text-black self-start'
                  }`}
               >
                  <ReactMarkdown>{message.content}</ReactMarkdown>
               </p>
            ))}
            {isBotTyping && (
               <div className="flex items-center gap-1 self-start p-3 bg-gray-100 rounded-xl">
                  <span className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-gray-500 animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 rounded-full bg-gray-500 animate-bounce [animation-delay:300ms]" />
               </div>
            )}
         </div>
         <form
            onSubmit={submitForm}
            onKeyDown={onKeyDown}
            ref={formRef}
            className="flex flex-col gap-2 items-end border-2 p-4 rounded-3xl"
         >
            <textarea
               placeholder="Ask anything"
               {...register('prompt', {
                  required: true,
                  validate: (value) => value.trim().length > 0,
               })}
               maxLength={1000}
               className="w-full border-0 focus:outline-0 resize-none"
            />

            <Button
               disabled={!formState.isValid || formState.isSubmitting}
               type="submit"
            >
               {formState.isSubmitting ? 'Sending...' : 'Send'}
            </Button>
         </form>
      </div>
   );
};

export default Chatbot;
