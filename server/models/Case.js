const mongoose = require('mongoose');

const CaseSchema = new mongoose.Schema({
  caseNumber: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  ipcSections: [{
    type: String,
    required: true
  }],
  status: {
    type: String,
    enum: [
      'FIR Filed', 
      'Investigation Ongoing', 
      'Case Submitted',
      'Sent to Court', 
      'Case Dismissed', 
      'FIR Cancelled',
      'Solved',
      'Closed'
    ],
    default: 'FIR Filed'
  },
  location: {
    address: String,
    area: String,
    city: String,
    state: String,
    pincode: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  dateOfOffense: {
    type: Date,
    required: true
  },
  dateOfFiling: {
    type: Date,
    default: Date.now
  },
  policeStation: {
    type: String,
    required: true
  },
  assignedOfficers: [{
    type: String
  }],
  suspects: [{
    name: {
      type: String,
      default: "Unknown"
    },
    age: {
      type: Number,
      min: 0,
      max: 120
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Male'
    },
    address: String,
    identificationMarks: String,
    photo: String,
    fingerprints: String,
    criminalHistory: String,
    status: {
      type: String,
      enum: ['Wanted', 'In Custody', 'Released', 'Absconding', 'Unknown'],
      default: 'Unknown'
    }
  }],
  victims: [{
    name: {
      type: String,
      default: "Unknown"
    },
    age: {
      type: Number,
      min: 0,
      max: 120
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Male'
    },
    address: String,
    contactNumber: String,
    statement: String
  }],
  witnesses: [{
    name: {
      type: String,
      default: "Unknown"
    },
    contactNumber: String,
    statement: String,
    relationToVictim: String
  }],
  evidence: [{
    name: {
      type: String,
      default: "Untitled Evidence"
    },
    type: { 
      type: String, 
      enum: ['Weapon', 'Document', 'Photo', 'Video', 'Audio', 'Physical', 'Digital', 'Other'],
      required: true
    },
    description: String,
    fileUrl: String,
    imageUrl: String,
    fileName: String,
    collectedBy: String,
    date: {
      type: Date
    },
    location: String
  }],
  caseUpdates: [{
    date: {
      type: Date,
      default: Date.now
    },
    description: String,
    updatedBy: {
      type: String,
      default: "1" // Default admin ID
    }
  }],
  createdBy: {
    type: String,
    default: "1" // Default admin ID
  },
  updatedBy: {
    type: String,
    default: "1" // Default admin ID
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Case', CaseSchema); 