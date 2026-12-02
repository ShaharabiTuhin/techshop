import {app,initializeBackend} from './app.js';

await initializeBackend();
const port=process.env.PORT||5000;
app.listen(port,()=>console.log(`TechShop BD API running on http://localhost:${port}`));
