//module 1=import requried 

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { error } = require('console');
const { title } = require('process');
const { type } = require('os');
require('dotenv').config();
//module 2 = express app initialization

const index= express();
const PORT = process.env.PORT || 3000;

//module 3 =middleware setup

index.use(cors());
index.use(express.json());


//module 4 = mongodb connect
const mongodb = process.env.MONGODB_URI;
mongoose.connect(mongodb)
.then(()=> console.log("successfully connected to mongo db"))
.catch(err =>error("error not connected to database",err));

//module 5 = schema 
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'name is required'],
  },
  email: {
    type: String,
    required: [true, 'email is required'],
  },
  userid: {
    type: Number,
    required: [true, 'id is required'],
  },
  number:{
    type : Number,
    required:[true,'number is manditory']
  }
});

const User = mongoose.model('User', userSchema);

//module 6= endpoints(Rest API)

// POST create new
index.post('/users', async (req, res) => {
  try {
    const { name, email, userid, number } = req.body;

    if (!name || !email || !userid) {
      return res.status(400).json({ error: 'name, email and userid are required fields.' });
    }

    const newuser = new User({ name, email, userid,number });
    const saveduser = await newuser.save();
    res.status(201).json(saveduser); // 201 Created

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

//Delete delete a user
index.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleteduser = await User.findByIdAndDelete(id);

    if (!deleteduser) {
      return res.status(404).json({ error: 'user not found.' });
    }

    res.status(200).json({ message: 'user deleted successfully.' });

  } catch (error) {
     // Handle invalid id format
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid user ID format.' });
    }
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

//put update a user
index.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateuser = req.body;

    const updateduser = await User.findByIdAndUpdate(id, updateuser, { 
      new: true, 
      runValidators: true 
    });

    // Validation (as required by the prompt)
    if (!updateduser) {
      return res.status(404).json({ error: 'user not found.' });
    }

    res.status(200).json(updateduser);

  } catch (error) {
    // Handle invalid id  format
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'invalid user id format or or invalid id' });
    }
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

//get gets all the uses or by id 
index.get('/users', async (req, res) => {
        try {
            const user = await User.find({}); 
            res.status(200).json(user);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    });

index.get('/users/:id' ,async (req, res) => {
        try {
            const user = await User.findById(req.params.id); // Find by ID from URL params
            if (!user) {
                return res.status(404).json({ message: 'user not found' });
            }
            res.status(200).json(user);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    });


//MODULE 7 = start server (express app)
index.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});


