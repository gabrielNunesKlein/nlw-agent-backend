import type { FastifyPluginCallbackZod } from "fastify-type-provider-zod"
import z from "zod"
import { generateEmbeddings, transcribeAudio } from "../../services/gemini.ts"
import { db } from "../../db/connection.ts"
import { schema } from "../../db/schema/index.ts"

export const uploadAudio: FastifyPluginCallbackZod = (app) => {
  app.post(
    "/rooms/:roomId/audio",
    {
      schema: {
        params: z.object({
          roomId: z.string(),
        }),
      },
    },
    async (request, reply) => {
      const { roomId } = request.params

      const audio = await request.file()

      if (!audio) {
        throw new Error("Audio is required.")
      }

      const audioBuffer = await audio.toBuffer()
      const audioAsBase64 = audioBuffer.toString("base64")

      const transcription = await transcribeAudio(audioAsBase64, audio.mimetype)
      const embeddings = await generateEmbeddings(transcription)

      const result = await db.insert(schema.audioChuncks).values({
        roomId,
        transcription,
        embeddings
      }).returning()

      const chunck = result[0]

      if(!chunck){
        throw new Error('Erro ao salvar chunck de áudio')
      }

      return reply.status(201).send({ chunckId: chunck.id })
    }
  )
}
