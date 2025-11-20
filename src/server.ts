import fastifyCors from "@fastify/cors"
import fastify from "fastify"
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod"
import { env } from "./env.ts"
import { createQuestion } from "./http/routes/create-question.ts"
import { createRoom } from "./http/routes/create-room.ts"
import { getRoomQuestions } from "./http/routes/get-room-question.ts"
import { getRoomsRoute } from "./http/routes/get-rooms.ts"

const app = fastify().withTypeProvider<ZodTypeProvider>()

app.register(fastifyCors, {
  origin: "http://localhost:5173",
})

app.setSerializerCompiler(serializerCompiler)
app.setValidatorCompiler(validatorCompiler)

app.get("/helth", () => "OK")

app.register(getRoomsRoute)
app.register(createRoom)
app.register(getRoomQuestions)
app.register(createQuestion)

app.listen({ port: env.PORT })
