
// ---------------------------------------------------------⬇ LAMBDA CODE BELOW ⬇ ------------------------------------------------------------------------------
import { LambdaClient, InvokeCommand } from "@aws-sdk/client-lambda";

// Initialize the SQS and Lambda clients
const lambdaClient = new LambdaClient({ region: 'us-east-2' });

const decodeBody = (requestBody) => {
	let bufferObj = Buffer.from(requestBody, "base64");
	let decodedString = bufferObj.toString("utf8");
	return decodedString;
}

export const handler = async (event, context, callback) => {
	try {

		let eventData = event
		let body = {
			"detail": {
				"metadata": {},
				"payload": {}
			}
		};
		if (eventData.detail.metadata["X-Shopify-Shop-Domain"] == 'v0srmi-gv.myshopify.com') {
			console.log("Ignoring request from spam domain:");
			return; // Exit early without invoking the next Lambda
		}
		if (eventData.detail.metadata["X-Shopify-Shop-Domain"] == "demo-store-health.myshopify.com") {
			console.log("metadata=======>", eventData.detail.metadata["X-Shopify-Topic"]);
			console.log("metadata domain=======>", eventData.detail.metadata["X-Shopify-Shop-Domain"]);
		}
		body.detail.metadata["X-Shopify-Shop-Domain"] = eventData.detail.metadata["X-Shopify-Shop-Domain"];
		body.detail.metadata["X-Shopify-Topic"] = eventData.detail.metadata["X-Shopify-Topic"];
		body.detail.payload = eventData.detail.payload;
		// console.log("metadata=======>", eventData.detail.metadata);
		// console.log(body.detail.payload, "this is payload")

		// Prepare parameters to invoke the next Lambda function
		const invokeCommand = new InvokeCommand({
			FunctionName: 'theVitalWebhookAPIsProd', // Replace with the name of your next Lambda function
			InvocationType: 'Event', // Event type means asynchronous invocation
			Payload: Buffer.from(JSON.stringify(body)) // Data to send to the next Lambda function
		});

		// Invoke the next Lambda function
		const invokeResponse = await lambdaClient.send(invokeCommand);
		// console.log("Lambda invoke response:", invokeResponse);

	} catch (err) {
		console.log(err);
		callback(err);
	}
};


// --------------------------------------------   ⬇ SQS CODE BELOW ⬇ (Use only if sqs is needed)  ------------------------------------------------------------------------

// import { SQSClient, GetQueueUrlCommand, SendMessageCommand } from "@aws-sdk/client-sqs";

// const sqsClient = new SQSClient({ region: 'us-east-2' });

// // Function to decode the request body from base64
// let decodeBody = (requestBody) => {
//     let bufferObj = Buffer.from(requestBody, "base64");
//     let decodedString = bufferObj.toString("utf8");
//     return decodedString;
// };

// // Main Lambda handler
// export const handler = async (event, context) => {
//     try {
//         let eventData=event
//         console.log("eventData=======>",eventData.detail.payload);

//         // Create the message body for SQS
//         let body = {
//             "detail": {
//                 "metadata": {},
//                 "payload": {}
//             }
//         };

//         body.detail.metadata["X-Shopify-Shop-Domain"]=eventData.detail.metadata["X-Shopify-Shop-Domain"];
//             body.detail.metadata["X-Shopify-Topic"]=eventData.detail.metadata["X-Shopify-Topic"];
//             body.detail.payload=eventData.detail.payload;

//         // Get SQS queue URL
//         const getQueueUrlCommand = new GetQueueUrlCommand({ QueueName: "TheVitalWebhookProd-Queue"});
//         const queueUrlResponse = await sqsClient.send(getQueueUrlCommand);

//         // Prepare SQS message parameters
//         const sqsMessageParams = {
//             MessageBody: JSON.stringify(body),
//             QueueUrl: queueUrlResponse.QueueUrl
//         };

//         // Send the message to SQS
//         const sendMessageCommand = new SendMessageCommand(sqsMessageParams);
//         const sendMessageResponse = await sqsClient.send(sendMessageCommand);

//         console.log("Success", sendMessageResponse.MessageId);
//         return sendMessageResponse;

//     } catch (err) {
//         console.log("Error:", err);
//         throw err;
//     }
// };

