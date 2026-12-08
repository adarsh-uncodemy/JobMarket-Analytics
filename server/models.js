const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const Job = model('Job', new Schema({
  title: String, company: String, city: { type: String, index: true },
  skills: [String], primarySkill: { type: String, index: true },
  remote: Boolean, experience: String, salaryLPA: Number, postedAt: Date,
}));
const Role = model('Role', new Schema({ role: String, totalJobs: Number, growth: Number, avgSalary: Number, share: Number }));
const Trend = model('Trend', new Schema({ month: String, order: Number, jobs: Number }));
const SkillTrend = model('SkillTrend', new Schema({ month: String, order: Number, Python: Number, SQL: Number, PowerBI: Number }));
const Category = model('Category', new Schema({ name: String, share: Number }));
const Stat = model('Stat', new Schema({ key: { type: String, unique: true }, value: Number }));
const Subscriber = model('Subscriber', new Schema({ email: { type: String, unique: true, lowercase: true } }, { timestamps: true }));

module.exports = { Job, Role, Trend, SkillTrend, Category, Stat, Subscriber };
