import express from "express";
import axios from "axios";
import { parseStringPromise } from "xml2js";

const app = express();
const port = process.env.PORT || 3000;

const USERNAME = process.env.AADE_USERNAME;
const PASSWORD = process.env.AADE_PASSWORD;

const SOAP_URL = "https://www1.gsis.gr/wsaade/RgWsPublic2/RgWsPublic2";

app.get("/check-afm", async (req, res) => {
  const { afm } = req.query;
  if (!afm) return res.status(400).json({ error: "Απαιτείται παράμετρος afm" });

  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:rg="http://rgwspublic2/RgWsPublic2">
      <soapenv:Header/>
      <soapenv:Body>
        <rg:rgWsPublicAfmMethod>
          <INPUT_REC>
            <afm_called_by>${USERNAME}</afm_called_by>
            <afm_called_for>${afm}</afm_called_for>
          </INPUT_REC>
        </rg:rgWsPublicAfmMethod>
      </soapenv:Body>
    </soapenv:Envelope>`;

  try {
    const response = await axios.post(SOAP_URL, soapBody, {
      auth: { username: USERNAME, password: PASSWORD },
      headers: { "Content-Type": "text/xml;charset=UTF-8", SOAPAction: "" }
    });

    const parsed = await parseStringPromise(response.data, { explicitArray: false });
    const result = parsed["soapenv:Envelope"]["soapenv:Body"];

    return res.json({ raw: result });
  } catch (error) {
    console.error("Σφάλμα:", error.message);
    return res.status(500).json({ error: "Σφάλμα επικοινωνίας με την ΑΑΔΕ" });
  }
});

app.listen(port, () => console.log(`AADE proxy running on port ${port}`));
