import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    dailyUsage: {
      date: {
        type: String,
        default: () => new Date().toISOString().slice(0, 10),
      },
      count: {
        type: Number,
        default: 0,
      },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.getQuotaStatus = function () {
  const limit = Number(process.env.DAILY_FREE_LIMIT || 10);
  const today = new Date().toISOString().slice(0, 10);
  const used = this.dailyUsage?.date === today ? this.dailyUsage.count : 0;
  return {
    limit,
    used,
    remaining: Math.max(0, limit - used),
    resetDate: today,
  };
};

export const User = mongoose.model('User', userSchema);
