import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { userRoutes } from './routes/userRoutes';
import { todoRoutes } from './routes/todoRoutes';
import swaggerSpec from './swagger';
import morgan from 'morgan'

const app = express();
app.use(express.json());
app.use(morgan('combined'))
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/users', userRoutes);
app.use('/todos', todoRoutes);

export { app };
