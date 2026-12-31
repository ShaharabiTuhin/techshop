import {Router} from 'express';
import {listProducts,getProduct,createProduct,updateProduct,deleteProduct} from '../controllers/productController.js';
import {register,login,demoLogin,me,adminLogin,firebaseLogin} from '../controllers/authController.js';
import {createOrder,myOrders,allOrders,stats,updateOrderStatus} from '../controllers/orderController.js';
import {productReviews,allReviews,addReview,addFeedback,allFeedback} from '../controllers/reviewController.js';
import {requireAuth,requireAdmin} from '../middleware/auth.js';
import {recommendPc} from '../controllers/recommendationController.js';
import {listOffers,replaceOffers} from '../controllers/offerController.js';
import {rateLimit} from '../middleware/rateLimit.js';
const r=Router();
// Express 4 does not catch async handler rejections: wrap every controller
// so a DB failure becomes the generic 500 in server.js, not a hung request.
const w=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const authLimit=rateLimit({windowMs:15*60*1000,max:10});   // login/register brute-force guard
const writeLimit=rateLimit({windowMs:15*60*1000,max:30});  // reviews/orders
const feedbackLimit=rateLimit({windowMs:15*60*1000,max:10}); // unauthenticated feedback spam guard
r.get('/health',(req,res)=>res.json({ok:true,service:'TechShop BD API',time:new Date().toISOString()}));
r.post('/recommendations/pc',rateLimit({windowMs:60*1000,max:8}),w(recommendPc)); // original Gemini AI advisor (catalog-preview fallback without GEMINI_API_KEY)
r.get('/products',w(listProducts)); r.get('/products/:slug',w(getProduct));
r.post('/products',requireAuth,requireAdmin,w(createProduct)); r.patch('/products/:id',requireAuth,requireAdmin,w(updateProduct)); r.delete('/products/:id',requireAuth,requireAdmin,w(deleteProduct));
r.post('/auth/register',authLimit,w(register)); r.post('/auth/login',authLimit,w(login));
r.post('/auth/demo-login',authLimit,w(demoLogin)); r.post('/auth/admin-login',authLimit,w(adminLogin));
r.post('/auth/firebase-login',authLimit,w(firebaseLogin)); r.get('/auth/me',requireAuth,me);
// Orders: no GET /orders/:id on purpose (IDOR surface). Customers use
// /orders/my (ownership-filtered); the full list + status change are admin-only.
r.post('/orders',requireAuth,writeLimit,w(createOrder)); r.get('/orders/my',requireAuth,w(myOrders));
r.get('/orders',requireAuth,requireAdmin,w(allOrders));
r.patch('/orders/:id/status',requireAuth,requireAdmin,w(updateOrderStatus));
r.get('/admin/stats',requireAuth,requireAdmin,w(stats));
r.get('/offers',w(listOffers)); r.put('/admin/offers',requireAuth,requireAdmin,w(replaceOffers));
r.get('/products/:slug/reviews',w(productReviews)); r.post('/reviews',requireAuth,writeLimit,w(addReview));
r.get('/admin/reviews',requireAuth,requireAdmin,w(allReviews));
r.post('/feedback',feedbackLimit,w(addFeedback)); r.get('/admin/feedback',requireAuth,requireAdmin,w(allFeedback));
r.use((req,res)=>res.status(404).json({message:'Not found'}));
export default r;
