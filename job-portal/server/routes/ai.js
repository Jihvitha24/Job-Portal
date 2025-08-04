const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const natural = require('natural');
const { WordTokenizer } = natural;
const stopwords = require('natural').stopwords;
const axios = require('axios');

const tokenizer = new WordTokenizer();

// Extract skills from text
router.post('/extract-skills', protect, async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({ message: 'Text is required' });
    }

    // Simple NLP processing for demo
    const tokens = tokenizer.tokenize(text.toLowerCase());
    const filteredTokens = tokens.filter(token => 
      token.length > 2 && !stopwords.words('english').includes(token)
    );

    // In a real app, you would use a more sophisticated NLP approach
    // or call an external API like OpenAI or MonkeyLearn
    
    // For demo, we'll just return the most common tokens as "skills"
    const skillCounts = {};
    filteredTokens.forEach(token => {
      skillCounts[token] = (skillCounts[token] || 0) + 1;
    });

    const sortedSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill]) => skill.charAt(0).toUpperCase() + skill.slice(1));

    res.json({ skills: sortedSkills });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// Match jobs to user profile
router.get('/match-jobs', protect, async (req, res) => {
  try {
    const user = req.user;
    const jobs = await Job.find({});

    // Simple matching algorithm for demo
    // In a real app, you would use more sophisticated NLP
    const matchedJobs = jobs.map(job => {
      const userSkills = user.skills || [];
      const jobSkills = job.skills || [];
      
      const intersection = userSkills.filter(skill => 
        jobSkills.some(js => js.toLowerCase() === skill.toLowerCase())
      );
      
      const matchScore = Math.min(
        Math.floor((intersection.length / jobSkills.length) * 100),
        100
      );
      
      return {
        ...job.toObject(),
        matchScore
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    res.json(matchedJobs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;