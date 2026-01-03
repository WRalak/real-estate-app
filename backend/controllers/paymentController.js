const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const AgentRequest = require('../models/AgentRequest');
const User = require('../models/User');
const sendEmail = require('../utils/mailService');
const sendSMS = require('../utils/smsService');

// @desc    Create Stripe checkout session for agent approval
// @route   POST /api/payments/create-checkout-session
// @access  Private
exports.createCheckoutSession = async (req, res) => {
    try {
        const agentRequest = await AgentRequest.findOne({ userId: req.user.id });

        if (!agentRequest) {
            return res.status(404).json({
                success: false,
                message: 'Agent request not found. Submit application first.'
            });
        }

        if (agentRequest.paymentStatus === 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Application already paid'
            });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: 'Real Estate Agent Approval Fee',
                            description: 'One-time fee for professional agent verification',
                        },
                        unit_amount: 5000, // $50.00
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL}/payment-cancel`,
            customer_email: req.user.email,
            metadata: {
                userId: req.user.id,
                requestId: agentRequest._id.toString()
            }
        });

        res.json({
            success: true,
            data: {
                sessionId: session.id,
                url: session.url
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Stripe webhook handler
// @route   POST /api/payments/webhook
// @access  Public
exports.stripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;

        // Fulfill the purchase
        const { userId, requestId } = session.metadata;

        await AgentRequest.findByIdAndUpdate(requestId, {
            paymentStatus: 'paid',
            paymentId: session.id,
            paymentAmount: session.amount_total / 100
        });

        // Notify user via Email and SMS
        const user = await User.findById(userId);
        if (user) {
            // Send Email
            await sendEmail({
                email: user.email,
                subject: 'Payment Successful - Agent Application',
                message: `Hi ${user.fullName}, your payment of $${session.amount_total / 100} for agent verification was successful. Our admins will review your documents shortly.`,
                html: `<h1>Payment Successful</h1><p>Hi ${user.fullName}, your payment for agent verification was successful.</p>`
            });

            // Send SMS
            if (user.phone) {
                await sendSMS(user.phone, `RealEstateApp: Payment received! Your agent application is now in review.`);
            }
        }
    }

    res.json({ received: true });
};
