const Case = require('../models/Case');
const path = require('path');
const mongoose = require('mongoose');

// Access in-memory storage from the parent module
let memoryStorage = { cases: [] };
try {
  memoryStorage = require('../server').memoryStorage;
} catch (error) {
  console.log('Could not import memory storage from server.js');
}

// Default admin ID for all operations
const DEFAULT_ADMIN_ID = "1";

// @desc    Create a new case
// @route   POST /api/cases
// @access  Protected
exports.createCase = async (req, res) => {
  try {
    console.log('Creating new case');
    console.log('Request body keys:', Object.keys(req.body));
    console.log('Request body:', req.body);
    console.log('Files received:', req.files ? req.files.length : 0);
    
    if (req.files) {
      req.files.forEach((file, index) => {
        console.log(`File ${index}: ${file.originalname}, Field: ${file.fieldname}`);
      });
    }
    
    // Parse JSON strings in the request body
    if (req.body.suspects) {
      try {
        console.log('Suspects before parsing:', req.body.suspects);
        req.body.suspects = JSON.parse(req.body.suspects);
        console.log(`Parsed ${req.body.suspects.length} suspects:`, JSON.stringify(req.body.suspects, null, 2));
      } catch (error) {
        console.error('Error parsing suspects JSON:', error);
        console.error('Problematic suspects JSON string:', req.body.suspects);
        req.body.suspects = [];
      }
    }
    
    if (req.body.victims) {
      try {
        console.log('Victims before parsing:', req.body.victims);
        req.body.victims = JSON.parse(req.body.victims);
        console.log(`Parsed ${req.body.victims.length} victims:`, JSON.stringify(req.body.victims, null, 2));
      } catch (error) {
        console.error('Error parsing victims JSON:', error);
        console.error('Problematic victims JSON string:', req.body.victims);
        req.body.victims = [];
      }
    }
    
    if (req.body.witnesses) {
      try {
        console.log('Witnesses before parsing:', req.body.witnesses);
        req.body.witnesses = JSON.parse(req.body.witnesses);
        console.log(`Parsed ${req.body.witnesses.length} witnesses:`, JSON.stringify(req.body.witnesses, null, 2));
      } catch (error) {
        console.error('Error parsing witnesses JSON:', error);
        console.error('Problematic witnesses JSON string:', req.body.witnesses);
        req.body.witnesses = [];
      }
    }
    
    if (req.body.evidence) {
      try {
        console.log('Evidence before parsing:', req.body.evidence);
        req.body.evidence = JSON.parse(req.body.evidence);
        console.log(`Parsed ${req.body.evidence.length} evidence items:`, JSON.stringify(req.body.evidence, null, 2));
      } catch (error) {
        console.error('Error parsing evidence JSON:', error);
        console.error('Problematic evidence JSON string:', req.body.evidence);
        req.body.evidence = [];
      }
    }
    
    if (req.body.location) {
      try {
        console.log('Location before parsing:', req.body.location);
        req.body.location = JSON.parse(req.body.location);
        console.log('Parsed location:', JSON.stringify(req.body.location, null, 2));
      } catch (error) {
        console.error('Error parsing location JSON:', error);
        console.error('Problematic location JSON string:', req.body.location);
      }
    }

    // Process suspect photos
    if (req.body.suspects && req.body.suspects.length > 0) {
      req.body.suspects = req.body.suspects.map((suspect, index) => {
        const suspectField = `suspect_${index}`;
        const photoFile = req.files?.find(file => file.fieldname === suspectField);
        
        if (photoFile) {
          console.log(`Found photo for suspect ${index}:`, photoFile.filename);
          return {
            ...suspect,
            photo: photoFile.filename
          };
        }
        
        return suspect;
      });
      
      console.log('Final suspects array after processing photos:', JSON.stringify(req.body.suspects, null, 2));
    }
    
    // Process evidence files
    if (req.body.evidence && req.body.evidence.length > 0) {
      console.log("Processing evidence items:", req.body.evidence.length);
      
      req.body.evidence = req.body.evidence.map((evidence, index) => {
        const evidenceField = `evidence_${index}`;
        const evidenceFile = req.files?.find(file => file.fieldname === evidenceField);
        
        // Make a clean copy with properly formatted fields
        const evidenceData = { 
          ...evidence,
          name: evidence.name || 'Untitled Evidence',
          type: evidence.type || 'Other',
          description: evidence.description || '',
        };
        
        if (evidenceFile) {
          console.log(`Found file for evidence ${index}:`, evidenceFile.filename);
          evidenceData.imageUrl = evidenceFile.filename;
          evidenceData.fileName = evidenceFile.originalname;
        }
        
        return evidenceData;
      });
      
      console.log(`Processed ${req.body.evidence.length} evidence items:`, JSON.stringify(req.body.evidence, null, 2));
    }
    
    // Create the case in the database
    console.log('Creating case with data structure:', Object.keys(req.body));
    console.log('Final req.body before creating case:', JSON.stringify(req.body, null, 2));
    
    // Check for MongoDB connection
    console.log('MongoDB connection state:', mongoose.connection.readyState);
    
    const newCase = new Case({
      ...req.body,
      // Set created by field if available from auth middleware
      ...(req.user && { createdBy: req.user.id })
    });
    
    console.log('Generated case model keys:', Object.keys(newCase._doc));
    console.log('Case Document ID:', newCase._id);
    
    // Save the case and catch any validation errors
    try {
      await newCase.save();
      console.log(`Case created with ID: ${newCase._id}`);
    } catch (validationError) {
      console.error('Mongoose validation error:', validationError);
      if (validationError.errors) {
        Object.keys(validationError.errors).forEach(key => {
          console.error(`Validation error for ${key}:`, validationError.errors[key].message);
        });
      }
      throw validationError;
    }
    
    // Fetch the case with populated data
    const populatedCase = await Case.findById(newCase._id)
      .populate('createdBy', 'name role')
      .populate('assignedOfficers', 'name role')
      .exec();
    
    console.log('Populated case:', populatedCase ? 'Found' : 'Not found');
    if (populatedCase) {
      console.log('Populated case fields:', Object.keys(populatedCase._doc));
      console.log('Has victims:', populatedCase.victims ? populatedCase.victims.length : 0);
      console.log('Has witnesses:', populatedCase.witnesses ? populatedCase.witnesses.length : 0);
      console.log('Has evidence:', populatedCase.evidence ? populatedCase.evidence.length : 0);
    }

    res.status(201).json({
      success: true,
      data: populatedCase
    });
  } catch (err) {
    console.error('Error creating case:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Error creating case',
      error: err.toString()
    });
  }
};

// @desc    Get all cases
// @route   GET /api/cases
// @access  Public
exports.getCases = async (req, res) => {
  try {
    let query;
    
    // Copy req.query
    const reqQuery = { ...req.query };
    
    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    
    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);
    
    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    
    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    
    // Finding resource
    query = Case.find(JSON.parse(queryStr));
    
    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }
    
    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }
    
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Case.countDocuments(JSON.parse(queryStr));
    
    query = query.skip(startIndex).limit(limit);
    
    // Executing query
    const cases = await query;
    
    // Pagination result
    const pagination = {};
    
    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }
    
    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }
    
    res.status(200).json({
      success: true,
      count: cases.length,
      pagination,
      data: cases
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get single case
// @route   GET /api/cases/:id
// @access  Public
exports.getCase = async (req, res) => {
  try {
    console.log(`Fetching case with ID: ${req.params.id}`);
    
    const caseItem = await Case.findById(req.params.id);
    
    if (!caseItem) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }
    
    // Log data to help with debugging
    console.log(`Case found with ID: ${caseItem._id}`);
    console.log(`Case has ${caseItem.suspects?.length || 0} suspects`);
    console.log(`Case has ${caseItem.victims?.length || 0} victims`);
    console.log(`Case has ${caseItem.witnesses?.length || 0} witnesses`);
    console.log(`Case has ${caseItem.evidence?.length || 0} evidence items`);
    
    res.status(200).json({
      success: true,
      data: caseItem
    });
  } catch (error) {
    console.error("Error retrieving case:", error);
    
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server Error: ' + error.message
    });
  }
};

// @desc    Update case
// @route   PUT /api/cases/:id
// @access  Protected
exports.updateCase = async (req, res) => {
  try {
    console.log(`Updating case with ID: ${req.params.id}`);
    console.log('Files received:', req.files ? req.files.length : 0);
    
    if (req.files && req.files.length > 0) {
      console.log('Files received:');
      req.files.forEach(file => {
        console.log(`${file.fieldname}: ${file.originalname} -> ${file.filename}`);
      });
    }
    
    // Parse JSON data
    ['suspects', 'victims', 'witnesses', 'evidence', 'location'].forEach(field => {
      if (req.body[field]) {
        try {
          req.body[field] = JSON.parse(req.body[field]);
          console.log(`Parsed ${field} data:`, 
            Array.isArray(req.body[field]) ? `${req.body[field].length} items` : 'Object');
        } catch (error) {
          console.error(`Error parsing ${field} JSON:`, error);
          if (field !== 'location') {
            req.body[field] = [];
          }
        }
      }
    });

    // Get existing case to preserve file paths that haven't changed
    const existingCase = await Case.findById(req.params.id);
    
    if (!existingCase) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }
    
    // Process suspect photos - keep existing ones if not updated
    if (req.body.suspects && req.body.suspects.length > 0) {
      req.body.suspects = req.body.suspects.map((suspect, index) => {
        const suspectField = `suspect_${index}`;
        const photoFile = req.files?.find(file => file.fieldname === suspectField);
        
        if (photoFile) {
          console.log(`Found new photo for suspect ${index}:`, photoFile.filename);
          return {
            ...suspect,
            photo: photoFile.filename
          };
        }
        
        // If no new photo but suspect existed before, try to keep the original photo
        if (existingCase.suspects && existingCase.suspects[index] && existingCase.suspects[index].photo) {
          console.log(`Preserving existing photo for suspect ${index}`);
          return {
            ...suspect,
            photo: existingCase.suspects[index].photo
          };
        }
        
        return suspect;
      });
    }
    
    // Process evidence files - keep existing ones if not updated
    if (req.body.evidence && req.body.evidence.length > 0) {
      req.body.evidence = req.body.evidence.map((evidence, index) => {
        const evidenceField = `evidence_${index}`;
        const evidenceFile = req.files?.find(file => file.fieldname === evidenceField);
        
        if (evidenceFile) {
          console.log(`Found new file for evidence ${index}:`, evidenceFile.filename);
          return {
            ...evidence,
            imageUrl: evidenceFile.filename
          };
        }
        
        // If no new file but evidence existed before, try to keep the original file
        if (existingCase.evidence && existingCase.evidence[index] && existingCase.evidence[index].imageUrl) {
          console.log(`Preserving existing file for evidence ${index}`);
          return {
            ...evidence,
            imageUrl: existingCase.evidence[index].imageUrl
          };
        }
        
        return evidence;
      });
    }

    // Update the case
    console.log('Updating case with data:', JSON.stringify(req.body, null, 2));
    
    const updatedCase = await Case.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
    .populate('createdBy', 'name role')
    .populate('assignedOfficers', 'name role')
    .exec();
    
    if (!updatedCase) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }
    
    console.log('Case updated successfully');
    
    res.status(200).json({
      success: true,
      data: updatedCase
    });
  } catch (err) {
    console.error('Error updating case:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Error updating case',
      error: err.toString()
    });
  }
};

// @desc    Delete case
// @route   DELETE /api/cases/:id
// @access  Public
exports.deleteCase = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    
    if (!caseItem) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }
    
    await caseItem.remove();
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error(error);
    
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Upload files for a case
// @route   POST /api/cases/:id/upload
// @access  Public
exports.uploadFiles = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    
    if (!caseItem) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one file'
      });
    }
    
    const files = req.files.map(file => {
      return {
        type: req.body.fileType || 'Document',
        description: req.body.description || file.originalname,
        fileUrl: `/uploads/${file.filename}`,
        collectedBy: 'Admin User',
        collectionDate: Date.now(),
        location: req.body.location || 'Station'
      };
    });
    
    // Add files to evidence array
    if (!caseItem.evidence) {
      caseItem.evidence = [];
    }
    
    caseItem.evidence = [...caseItem.evidence, ...files];
    
    // Add update
    if (!caseItem.caseUpdates) {
      caseItem.caseUpdates = [];
    }
    
    caseItem.caseUpdates.push({
      date: Date.now(),
      description: `${files.length} files added to evidence by Admin User`,
      updatedBy: DEFAULT_ADMIN_ID
    });
    
    // Update last updated info
    caseItem.updatedBy = DEFAULT_ADMIN_ID;
    caseItem.updatedAt = Date.now();
    
    await caseItem.save();
    
    res.status(200).json({
      success: true,
      data: caseItem
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
}; 