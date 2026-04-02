// import { Request, Response } from "express";
// import campaignPredictionService from "../services/campaignPredictionService";

// class PredictionController {
//   async predict(req: Request, res: Response) {
//     try {
//       const { type, data, collectedInfo, sessionId } = req.body;

//       if (!type || !data) {
//         return res.status(400).json({
//           error: "Missing type or data",
//         });
//       }

//       const result = await campaignPredictionService.predict({
//         type,
//         data,
//         collectedInfo,
//         sessionId,
//       });

//       console.log("Validation Request:", {
//         type,
//         sessionId,
//         timestamp: Date.now()
//       });

//       res.json({
//         success: true,
//         ...result,
//       });

//     } catch (e: any) {
//       console.error("Prediction error:", e);
//       res.status(500).json({ error: e.message });
//     }
//   }
// }

// export default new PredictionController();


import { Request, Response } from "express";
import campaignPredictionService from "../services/campaignPredictionService";
import campaignReportService from "../services/campaignReportService";

class PredictionController {
  async predict(req: Request, res: Response) {
    try {
      const { type, data, collectedInfo, sessionId } = req.body;

      if (!type || !data) {
        return res.status(400).json({
          error: "Missing type or data",
        });
      }

      // 🔹 STEP 1: Prediction
      const prediction = await campaignPredictionService.predict({
        type,
        data,
        collectedInfo,
        sessionId,
      });

      // 🔹 STEP 2: Report (ONLY for marketing plan)
      let report = null;

      if (type === "marketingPlan") {
        report = await campaignReportService.generateReport({
          plan: data.plan,
          prediction,
          collectedInfo,
        });
      }

      // 🔹 LOGGING
      console.log("Validation Request:", {
        type,
        sessionId,
        score: prediction.successScore,
        timestamp: Date.now(),
      });

      // 🔥 FINAL RESPONSE
      res.json({
        success: true,
        prediction,
        report,
      });

    } catch (e: any) {
      console.error("Prediction error:", e);
      res.status(500).json({ error: e.message });
    }
  }
}

export default new PredictionController();