import mongoose from 'mongoose';

const HealthRecordSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  age: { type: Number, required: true },
  height: { type: Number, required: true }, // in cm
  weight: { type: Number, required: true }, // in kg
  bloodGroup: { type: String, required: true },
  bmi: { type: Number },
  analysisResult: {
    dietPlan: [String],
    potentialDiseases: [String],
    medicalTreatment: [String],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// This checks if the model is already compiled to prevent errors during hot reloading
export default mongoose.models.HealthRecord || mongoose.model('HealthRecord', HealthRecordSchema);