const express = require('express');
const router = express.Router();
const railwayService = require('../services/railwayService');
const logger = require('../utils/logger');

// Validation middleware
const validateScheduleParams = (req, res, next) => {
  const { from, to } = req.query;
  if (!from || !to) {
    return res.status(400).json({
      error: 'Missing required parameters',
      message: 'Both from and to station codes are required'
    });
  }
  next();
};

const validateTrainNumber = (req, res, next) => {
  const { trainNumber } = req.query;
  if (!trainNumber) {
    return res.status(400).json({
      error: 'Missing required parameter',
      message: 'Train number is required'
    });
  }
  next();
};

const validatePNR = (req, res, next) => {
  const { pnr } = req.query;
  if (!pnr || pnr.length !== 10) {
    return res.status(400).json({
      error: 'Invalid PNR',
      message: 'PNR must be 10 digits'
    });
  }
  next();
};

const validateStationCode = (req, res, next) => {
  const { code } = req.query;
  if (!code) {
    return res.status(400).json({
      error: 'Missing required parameter',
      message: 'Station code is required'
    });
  }
  next();
};

// Train Schedules
router.get('/train-schedules', validateScheduleParams, async (req, res, next) => {
  try {
    const { from, to, date } = req.query;
    logger.info(`Fetching schedules from ${from} to ${to} on ${date}`);
    
    const schedules = await railwayService.getTrainSchedules(from, to, date);
    res.json(schedules);
  } catch (error) {
    next(error);
  }
});

// Live Status
router.get('/live-status/:trainNumber', async (req, res, next) => {
  try {
    const { trainNumber } = req.params;
    const { date } = req.query;
    
    logger.info(`Fetching live status for train ${trainNumber}`);
    
    const status = await railwayService.getLiveStatus(trainNumber, date);
    res.json(status);
  } catch (error) {
    next(error);
  }
});

// PNR Status
router.get('/pnr-status/:pnr', async (req, res, next) => {
  try {
    const { pnr } = req.params;
    
    if (pnr.length !== 10) {
      return res.status(400).json({
        error: 'Invalid PNR',
        message: 'PNR must be 10 digits'
      });
    }
    
    logger.info(`Fetching PNR status for ${pnr}`);
    
    const status = await railwayService.getPNRStatus(pnr);
    res.json(status);
  } catch (error) {
    next(error);
  }
});

// Station Details
router.get('/station-details/:code', async (req, res, next) => {
  try {
    const { code } = req.params;
    
    logger.info(`Fetching station details for ${code}`);
    
    const station = await railwayService.getStationDetails(code.toUpperCase());
    res.json(station);
  } catch (error) {
    next(error);
  }
});

// Seat Availability
router.get('/seat-availability/:trainNumber/:date/:class', async (req, res, next) => {
  try {
    const { trainNumber, date, class: trainClass } = req.params;
    const { from, to } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({
        error: 'Missing required parameters',
        message: 'Both from and to station codes are required'
      });
    }
    
    logger.info(`Fetching seat availability for train ${trainNumber} from ${from} to ${to}`);
    
    const availability = await railwayService.getSeatAvailability(trainNumber, from, to, date, trainClass);
    res.json(availability);
  } catch (error) {
    next(error);
  }
});

module.exports = router;