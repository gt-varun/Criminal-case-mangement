const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const fs = require('fs');

// Load environment variables
dotenv.config();

// Import config
const config = require('./config/config');

// Import Case model
const Case = require('./models/Case');

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory at:', uploadsDir);
}

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Helper function to generate dummy cases
const generateDummyCases = (numCases) => {
  const cases = [];
  const statuses = ['FIR Filed', 'Investigation Ongoing', 'Case Submitted', 'Sent to Court', 'Case Dismissed', 'FIR Cancelled', 'Solved', 'Closed'];
  const ipcSections = ['302 (Murder)', '376 (Rape)', '395 (Dacoity)', '420 (Cheating)', '326 (Voluntarily causing grievous hurt)', '307 (Attempt to murder)', '354 (Assault or criminal force to woman)'];
  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow'];
  const names = ['Ramesh Singh', 'Priya Sharma', 'Amit Patel', 'Sneha Gupta', 'Rajesh Kumar', 'Deepika Verma', 'Sanjay Yadav', 'Neha Agarwal', 'Vikram Joshi', 'Anjali Singh', 'Mohammed Khan', 'Fatima Ali', 'Abdul Rahman', 'Zainab Khan'];
  const genders = ['Male', 'Female'];
  const crimeDescriptions = [
    'Investigation ongoing for a case reported on Date. Details are being collected from witnesses and evidence is being analyzed.',
    'Suspect apprehended at Location with stolen goods. Further investigation is in progress.',
    'Witness statements point towards a group of individuals operating in the Area. Surveillance is ongoing.',
    'Evidence collected from the crime scene is being analyzed for forensic data.',
    'Case status updated to Solved after the arrest and confession of the primary suspect.'
  ];

  for (let i = 1; i <= numCases; i++) {
    const caseNumber = `CASE-${Date.now()}-${i}`;
    const selectedIPC = [];
    for(let j = 0; j < Math.floor(Math.random() * 3) + 1; j++) {
        selectedIPC.push(ipcSections[Math.floor(Math.random() * ipcSections.length)]);
    }
    const title = `Case of ${selectedIPC[0].split(' (')[0]}`;
    const description = crimeDescriptions[Math.floor(Math.random() * crimeDescriptions.length)].replace('Date', new Date().toLocaleDateString()).replace('Location', cities[Math.floor(Math.random() * cities.length)] + ' Area').replace('Area', cities[Math.floor(Math.random() * cities.length)] + ' Area');

    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];
    const dateOfOffense = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);
    const dateOfFiling = new Date();
    const policeStation = `${city} Police Station`;

    const numSuspects = Math.random() > 0.3 ? Math.floor(Math.random() * 3) : 0; // 70% chance of 0-2 suspects
    const suspects = [];
    for(let j = 0; j < numSuspects; j++) {
        const gender = genders[Math.floor(Math.random() * genders.length)];
        // Using randomuser.me for more diverse and realistic placeholder images
        const photoUrl = `https://randomuser.me/api/portraits/${gender === 'Male' ? 'men' : 'women'}/${Math.floor(Math.random() * 100)}.jpg`;

        suspects.push({
            name: `${names[Math.floor(Math.random() * names.length)]}`,
            age: Math.floor(Math.random() * 40) + 20, // Age between 20 and 60
            gender: gender,
            address: `${city} Area`,
            identificationMarks: `Scar on ${Math.random() > 0.5 ? 'left' : 'right'} cheek`,
            photo: photoUrl,
            criminalHistory: Math.random() > 0.5 ? 'Previous arrests for theft' : 'No known history',
            status: Math.random() > 0.7 ? 'Wanted' : 'Unknown'
        });
    }

    const numVictims = Math.random() > 0.2 ? Math.floor(Math.random() * 2) + 1 : 0; // 80% chance of 1-2 victims
    const victims = [];
    for(let j = 0; j < numVictims; j++) {
        const gender = genders[Math.floor(Math.random() * genders.length)];
        victims.push({
            name: `${names[Math.floor(Math.random() * names.length)]}`,
            age: Math.floor(Math.random() * 50) + 15, // Age between 15 and 65
            gender: gender,
            address: `${city} Area`,
            contactNumber: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
            statement: `Provided statement regarding the incident on ${new Date().toLocaleDateString()}.`
        });
    }

    const numWitnesses = Math.random() > 0.3 ? Math.floor(Math.random() * 3) : 0; // 70% chance of 0-2 witnesses
    const witnesses = [];
    for(let j = 0; j < numWitnesses; j++) {
        witnesses.push({
            name: `${names[Math.floor(Math.random() * names.length)]}`,
            contactNumber: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
            statement: `Saw some activity near the crime scene.`,
            relationToVictim: Math.random() > 0.5 ? 'Neighbor' : 'Passerby'
        });
    }
    
    const numEvidence = Math.random() > 0.4 ? Math.floor(Math.random() * 4) : 0; // 60% chance of 0-3 evidence items
    const evidence = [];
    const evidenceTypes = ['Weapon', 'Document', 'Photo', 'Physical', 'Digital']; // Added Digital evidence type
    for(let j = 0; j < numEvidence; j++) {
      const type = evidenceTypes[Math.floor(Math.random() * evidenceTypes.length)];
      evidence.push({
        name: `${type} from scene`,
        type: type,
        description: `Collected from location ${city} Area. ` + (type === 'Digital' ? 'Data extracted from device.' : ''),
        // Using placeholder image URLs for 'Photo' and 'Digital' type (if applicable)
        imageUrl: (type === 'Photo' || type === 'Digital') ? `https://via.placeholder.com/150?text=${type.toUpperCase()}+${j+1}` : undefined,
        collectedBy: `Officer ${names[Math.floor(Math.random() * names.length)].split(' ')[0]}`, // Use first name
        date: new Date(dateOfFiling.getTime() + Math.floor(Math.random() * 5) * 24 * 60 * 60 * 1000), // collected within 5 days
        location: `${city} Crime Scene`
      });
    }


    cases.push({
      caseNumber: caseNumber,
      title: title,
      description: description,
      ipcSections: selectedIPC,
      status: status,
      location: {
        address: `${city} Street ${Math.floor(Math.random() * 1000)}`,
        area: `${city} Area ${Math.floor(Math.random() * 20)}`,
        city: city,
        state: 'Karnataka',
        pincode: `${Math.floor(Math.random() * 90000) + 10000}`,
        coordinates: {
          latitude: (Math.random() * (13.5 - 12.5) + 12.5).toFixed(6),
          longitude: (Math.random() * (78 - 77) + 77).toFixed(6)
        }
      },
      dateOfOffense: dateOfOffense,
      dateOfFiling: dateOfFiling,
      policeStation: policeStation,
      assignedOfficers: Math.random() > 0.3 ? [`Officer ${names[Math.floor(Math.random() * names.length)].split(' ')[0]}`] : [], // 70% chance of being assigned
      suspects: suspects,
      victims: victims,
      witnesses: witnesses,
      evidence: evidence,
      createdBy: 'Dummy Data Generator',
      updatedBy: 'Dummy Data Generator',
      createdAt: dateOfFiling,
      updatedAt: new Date()
    });
  }
  return cases;
};

// Temporary route to insert dummy case data for development purposes
app.post('/api/cases/insert-dummy-data', async (req, res) => {
  try {
    const dummyCases = generateDummyCases(55); // Generate around 55 cases
    const result = await Case.insertMany(dummyCases);
    console.log(`Inserted ${result.length} dummy cases.`);
    res.status(200).json({ success: true, message: `Inserted ${result.length} dummy cases.` });
  } catch (error) {
    console.error('Error inserting dummy cases:', error);
    res.status(500).json({ success: false, message: 'Error inserting dummy cases.', error: error.message });
  }
});

// Import routes
const caseRoutes = require('./routes/case');

// Use routes without any authentication middleware
app.use('/api/cases', caseRoutes);

// Create in-memory storage fallback
let memoryStorage = {
  cases: []
};

// Export for other modules to access
module.exports.memoryStorage = memoryStorage;

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  app.use(express.static(path.join(__dirname, '../client/build')));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client/build', 'index.html'));
  });
}

// Connect to MongoDB
mongoose.connect(config.mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 10000,
  retryWrites: true,
  w: 'majority'
})
  .then(() => {
    console.log('Connected to MongoDB');
    
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
      fs.mkdirSync(path.join(__dirname, 'uploads'));
      console.log('Created uploads directory');
    }
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    console.log('Using fallback in-memory storage');
  });

// Add connection error handler
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

// Add reconnection handler
mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected. Attempting to reconnect...');
  mongoose.connect(config.mongoURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 10000,
    retryWrites: true,
    w: 'majority'
  });
});

// Fix Case DELETE route
app.delete('/api/cases/:id', async (req, res) => {
  try {
    console.log(`Deleting case with ID: ${req.params.id}`);
    
    // Check if MongoDB is connected
    if (mongoose.connection.readyState === 1) {
      // Try to delete from MongoDB
      const caseItem = await Case.findById(req.params.id);
      
      if (!caseItem) {
        return res.status(404).json({
          success: false,
          message: 'Case not found in database'
        });
      }
      
      await Case.findByIdAndDelete(req.params.id);
      console.log(`Case with ID ${req.params.id} deleted from MongoDB`);
    } else {
      // Use in-memory storage
      console.log('Using in-memory storage for deletion');
      const caseIndex = memoryStorage.cases.findIndex(c => c._id === req.params.id);
      
      if (caseIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'Case not found in memory storage'
        });
      }
      
      // Remove from memory storage
      memoryStorage.cases.splice(caseIndex, 1);
      console.log(`Case with ID ${req.params.id} deleted from memory storage`);
    }
    
    res.status(200).json({
      success: true,
      message: 'Case deleted successfully',
      data: {}
    });
  } catch (error) {
    console.error('Error deleting case:', error);
    
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Case not found (invalid ID format)'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server Error: ' + error.message
    });
  }
});

// Add debugging route to check MongoDB connection
app.get('/api/debug/database', (req, res) => {
  try {
    const state = mongoose.connection.readyState;
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    res.json({
      state: states[state],
      databaseName: mongoose.connection.name,
      connected: state === 1,
      host: mongoose.connection.host,
      models: Object.keys(mongoose.models)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add test route
app.get('/api/test/create-case', async (req, res) => {
  try {
    const testCase = new Case({
      caseNumber: 'TEST-' + Date.now(),
      title: 'Test Case',
      description: 'This is a test case created from the test endpoint',
      ipcSections: ['302', '420'],
      status: 'Investigation Ongoing',
      dateOfOffense: new Date(),
      dateOfFiling: new Date(),
      policeStation: 'Test Station',
      location: {
        address: 'Test Address',
        city: 'Test City',
        state: 'Test State'
      }
    });
    
    await testCase.save();
    
    res.json({
      success: true,
      message: 'Test case created successfully',
      data: testCase
    });
  } catch (error) {
    console.error('Error creating test case:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating test case',
      error: error.message
    });
  }
});

// Get all cases with minimal info
app.get('/api/test/cases', async (req, res) => {
  try {
    const cases = await Case.find().select('_id caseNumber title status dateOfFiling');
    res.json({
      success: true,
      count: cases.length,
      data: cases
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching cases',
      error: error.message
    });
  }
});

// Direct delete endpoint for debugging
app.delete('/api/direct-delete/:id', async (req, res) => {
  try {
    const id = req.params.id;
    console.log(`[Direct delete] Attempting to delete case with ID: ${id}`);
    
    const dbState = mongoose.connection.readyState;
    console.log(`[Direct delete] MongoDB connection state: ${dbState}`);
    
    let result = { dbOperation: false, memoryOperation: false };
    
    // Try MongoDB delete if connected
    if (dbState === 1) {
      try {
        const deleteResult = await Case.findByIdAndDelete(id);
        result.dbOperation = !!deleteResult;
        console.log(`[Direct delete] MongoDB delete result:`, deleteResult ? 'Success' : 'Not found');
      } catch (dbError) {
        console.error(`[Direct delete] MongoDB delete error:`, dbError);
        result.dbError = dbError.message;
      }
    }
    
    // Try memory delete as well
    try {
      const initialLength = memoryStorage.cases.length;
      memoryStorage.cases = memoryStorage.cases.filter(c => c._id !== id);
      const afterLength = memoryStorage.cases.length;
      result.memoryOperation = initialLength > afterLength;
      console.log(`[Direct delete] Memory delete: ${result.memoryOperation ? 'Removed' : 'Not found'}`);
    } catch (memoryError) {
      console.error(`[Direct delete] Memory delete error:`, memoryError);
      result.memoryError = memoryError.message;
    }
    
    // Return detailed info about the operation
    res.json({
      success: result.dbOperation || result.memoryOperation,
      message: 'Delete operation completed',
      details: {
        id,
        mongoDbConnected: dbState === 1,
        mongoDbDeleteSuccessful: result.dbOperation,
        memoryDeleteSuccessful: result.memoryOperation,
        errors: {
          db: result.dbError,
          memory: result.memoryError
        }
      }
    });
  } catch (error) {
    console.error('[Direct delete] Unexpected error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during direct delete',
      error: error.message
    });
  }
});

// Add test route for creating a complete case
app.post('/api/cases', async (req, res) => {
  try {
    console.log('Creating new case');
    console.log('Request body keys:', Object.keys(req.body));
    console.log('Request body:', req.body);

    // Generate a unique case number if not provided
    if (!req.body.caseNumber) {
      const timestamp = Date.now();
      req.body.caseNumber = `CASE-${timestamp}`;
    }
    // No need to check for duplicate case number here, it's handled in the controller

    // Parse the data
    const caseData = {
      ...req.body,
      suspects: Array.isArray(req.body.suspects) ? req.body.suspects : [],
      victims: Array.isArray(req.body.victims) ? req.body.victims : [],
      witnesses: Array.isArray(req.body.witnesses) ? req.body.witnesses : [],
      evidence: Array.isArray(req.body.evidence) ? req.body.evidence : []
    };

    console.log('Creating case with data:', caseData);

    const newCase = new Case(caseData);
    await newCase.save();

    res.status(201).json({
      success: true,
      message: 'Case created successfully',
      data: newCase
    });
  } catch (error) {
    console.error('Error creating case:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating case',
      error: error.message
    });
  }
});

// Temporary route to clear all cases for development purposes
app.delete('/api/cases/clear-all', async (req, res) => {
  try {
    const result = await Case.deleteMany({});
    console.log(`Cleared ${result.deletedCount} cases from the database.`);
    res.status(200).json({ success: true, message: `Cleared ${result.deletedCount} cases.` });
  } catch (error) {
    console.error('Error clearing cases:', error);
    res.status(500).json({ success: false, message: 'Error clearing cases.', error: error.message });
  }
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Authentication disabled - direct access enabled`);
}); 