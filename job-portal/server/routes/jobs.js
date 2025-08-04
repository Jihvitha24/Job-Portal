const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect } = require('../middleware/auth');
const { checkPayment } = require('../middleware/payment');

// Get all jobs (with filters)
router.get('/', async (req, res) => {
  try {
    const { search, skills, minSalary, maxSalary } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    if (skills) {
      const skillsArray = Array.isArray(skills) ? skills : skills.split(',');
      query.skills = { $in: skillsArray };
    }

    if (minSalary) query.salary = { $gte: Number(minSalary) };
    if (maxSalary) {
      query.salary = query.salary || {};
      query.salary.$lte = Number(maxSalary);
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// Create a new job (requires payment)
router.post('/', protect, checkPayment, async (req, res) => {
  try {
    const { title, description, company, salary, skills, location } = req.body;
    
    const newJob = new Job({
      title,
      description,
      company,
      salary,
      skills,
      location,
      postedBy: req.user.id
    });

    const job = await newJob.save();
    res.status(201).json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// Get job by ID
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email walletAddress');
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    res.json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;