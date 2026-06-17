import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendance extends Document {
  name: string;
  confirmed: boolean;
}

const AttendanceSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  confirmed: { type: Boolean, required: true },
});

export const Attendance = mongoose.model<IAttendance>('Attendance', AttendanceSchema);
