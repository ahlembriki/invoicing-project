/*import { NextApiRequest, NextApiResponse } from 'next';
import { GoogleAuth } from 'google-auth-library';
import axios from 'axios';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    const projectId = 'zc-invoice-assistant-bdim';
    const sessionId = 'unique-session-id';
    const url = `https://dialogflow.googleapis.com/v2/projects/${projectId}/agent/sessions/${sessionId}:detectIntent`;

    const auth = new GoogleAuth({
        credentials: {
            type: "service_account",
            project_id: "zc-invoice-assistant-bdim",
            private_key_id: "236ede79b87bf6a3de510be4b8bc1a779e84b491",
            private_key: `-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCuryFwGndeFtas\nWRlefOLIcTT6Z5b4MX+5nHJ1jxGACA35sQuxkV+FFPwxKcJFrna1OzhK7xCw3Aex\nT1zufd8g6ZR/gI2sPsdah9SXG6GGIDalIfVcxX7Ux/pW84+oYUnFk+EMHSHjRWcM\ndEr7UUtGFtDnrw+tpObqrvYJryZaBEXijgGYt9FLTkIUzR4wK9K4VDbgbyz4Zsfs\nGdOKe1mN1hoOsW0YTAW+whe1H1aoCHEImtswNk1WVTM5EbAaA64AQSneoS2iYcCP\nedfHkKAoeaP//hfLwPpbycep+/DvIUvc41y3Mjs7mdMZGblGSUmyC34mxYwUnUjL\nlCEPZIC3AgMBAAECggEAVQhPQKDBhn2bll3w6XvlcSkaXuJaLQr7X8D2Pp+cJzTE\niM1UIeXgF4o1kUEAnqbkhigDqQZim5Uf8YHufPGs0fqiHMbZMAWHSVxhcgUzRXUc\n5Jl5NOW2baHDDNyXC6IAJTttC1aLDnTUSs25SkkyWTX2DzG6cg6ZkZgFkIVAKASq\nfbkFJCPLLssuCnmfk35JL6m6gfY1lMgfAJWEvPI8CGWwLYb/DNZWUBit+h9TRsuN\nnns9CGFbBM/LGF0uywD7qR+Ck0UCXsOtM+g0vPLjcTmMVHfNNRded+bT5Ed/YVGa\nvMHFfEhk7rHO+S6dtwO3/bqg0dxgAVAE/ymsT8XOIQKBgQDaGjM75pDMhqYp4xkw\n2uUTJKjiQSFWgJs0ENqjO2UX8/YjQFHprRwgbKzbEQCA6OewRmVUbRa/UJVxPmuX\nVEpb3j7i3K6IvYrUP0hMAcce7TLtJlHTNTZcsvp1NIrQQIIz3st+83c7McGQ3TRL\n4+Fsv/z5xCJdScM+n1CvCPiHvwKBgQDNCZDyfu6cff1CuifJFc2Wfc2P4NO1GAQr\nKYOtBe1W0B+L1CxogW+mWzkXEEgBfuBkfeWjPIgvGz+XB8I82W8eym9yNKaChLiG\nubiw0iHFodKFoJ38ndK6bONSLVJpjgSKOj3J2N5AGRHIE3CIvDBv8bLbJKFGJXsn\nmPmbhD8FCQKBgDVETNsGVrr877wvMMnTzDq+q1iG26OKyV0P+LYBHZGaDbVSUi8m\nDkaFBDqEjoDtYRiWOM1Dz1huT/FWc2SEO5zwTJ+PkjjnQe7QfdHCZWVSPSvaPgW9\na0d8ltrlODngZ2xPr5eT0rzsTAAbZlhakYXD5f8CPfpWt46lzkjRghF1AoGATi+q\nrT4IAXbtv6c7CqwcxJlebNIgCPuKg2cGRlFvSt58WRbkhElvaPF6WLglrSRTrx5v\nFgs8JzJt0krsH8YOYKBzVQqMwFKaBw4FRrAqnrFxlPFFrZIFTH+/Q5PyzDuSsZ85\n9qGTRsAIjtIS5KFWmymAuZ5DPXuHdfcYn9wTJ/kCgYAnuLPDw1A3U3yI1DE46rsQ\n7TuajvSR4Xu6foW7mC/ao8qDL0yxOYx0aUGOMzrqJU71G0KXrrX0RJ45rHbPBMrR\nVz+30aTZnLeBdXMjE/4rAz3QpAuWht28qrNh1ubcdQIPQiGeJHG495DPCSidH35i\nrHTQHR0BcU88lW7xVjsH0g==\n-----END PRIVATE KEY-----\n`,
            client_email: "invoicing-assistant@zc-invoice-assistant-bdim.iam.gserviceaccount.com",
            client_id: "111883346937508450498",
        },
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    });

    try {
        const client = await auth.getClient();
        const accessToken = await client.getAccessToken();

        const response = await axios.post(
            url,
            {
                queryInput: {
                    text: {
                        text: message,
                        languageCode: 'en',
                    },
                },
            },
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        res.status(200).json(response.data.queryResult.fulfillmentText);
    } catch (error) {
        console.error('Error communicating with Dialogflow:', error);
        res.status(500).json({ error: 'Failed to communicate with Dialogflow' });
    }
}*/