import express from 'express'
import dotenv from 'dotenv'
import { connectDb } from './src/config/db.js'
import authRouter from './src/routes/auth.routes.js'
import cors from 'cors'
import voterRouter from './src/routes/voter.routes.js'
import campaignRoutes from './src/routes/campaign.routes.js'

dotenv.config()
const PORT = process.env.PORT || 3000

const app = express()
connectDb()
app.use(cors("*"))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))


app.use('/api/v1/auth', authRouter)
app.use('/api/v1/voters', voterRouter)
app.use("/api/v1/campaigns", campaignRoutes);

app.get('/', (req, res) => {
    res.send('Hello World!')
})
app.listen(PORT, () => {
    console.log(`Server is running on ${PORT} `)
})   