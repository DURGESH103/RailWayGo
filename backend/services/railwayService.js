const axios = require('axios');
const logger = require('../utils/logger');
const { cache, getCacheKey } = require('../utils/cache');

class RailwayService {
  constructor() {
    this.rapidApiKey = process.env.RAPIDAPI_KEY;
    this.rapidApi = axios.create({
      baseURL: 'https://train-running-status-indian-railways.p.rapidapi.com',
      headers: {
        'X-RapidAPI-Key': this.rapidApiKey,
        'X-RapidAPI-Host': 'train-running-status-indian-railways.p.rapidapi.com'
      }
    });
  }

  async getTrainSchedules(from, to, date) {
    const cacheKey = getCacheKey('schedules', { from, to, date });
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      // This API doesn't support train search, using mock data
      const trains = [
        {
          trainNumber: "12345",
          trainName: "Rajdhani Express",
          from: from,
          to: to,
          departure: "06:00",
          arrival: "14:30",
          duration: "8h 30m",
          daysRunning: "Daily",
          type: "Superfast"
        },
        {
          trainNumber: "12301",
          trainName: "Howrah Rajdhani",
          from: from,
          to: to,
          departure: "16:55",
          arrival: "09:55",
          duration: "17h 00m",
          daysRunning: "Daily",
          type: "Rajdhani"
        }
      ];

      cache.set(cacheKey, trains);
      return trains;
    } catch (error) {
      logger.error('Error fetching train schedules:', error);
      return trains;
    }
  }

  async getLiveStatus(trainNumber, date) {
    const cacheKey = getCacheKey('live-status', { trainNumber, date });
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.rapidApi.get(`/trainman/${trainNumber}`);
      
      const data = response.data;
      const result = {
        trainNumber: trainNumber,
        trainName: data.train_name || "Train " + trainNumber,
        currentStation: data.current_station || "Unknown",
        delay: data.delay || "On Time",
        lastUpdated: new Date().toLocaleString(),
        currentStationIndex: data.current_station_index || 0,
        stations: data.stations?.map(station => ({
          name: station.station_name,
          code: station.station_code,
          arrivalTime: station.arrival_time,
          departureTime: station.departure_time,
          platform: station.platform || "TBD"
        })) || [],
        totalDistance: data.distance || "N/A",
        journeyTime: data.duration || "N/A",
        averageSpeed: data.speed || "N/A"
      };

      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      logger.error('Error fetching live status:', error);
      // Fallback mock data
      const mockData = {
        trainNumber: trainNumber,
        trainName: "Train " + trainNumber,
        currentStation: "Unknown",
        delay: "Data Unavailable",
        lastUpdated: new Date().toLocaleString(),
        currentStationIndex: 0,
        stations: [],
        totalDistance: "N/A",
        journeyTime: "N/A",
        averageSpeed: "N/A"
      };
      return mockData;
    }
  }

  async getPNRStatus(pnr) {
    const cacheKey = getCacheKey('pnr-status', { pnr });
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      // Mock data - replace with actual API
      const mockData = {
        pnr: pnr,
        trainNumber: "12345",
        trainName: "Rajdhani Express",
        dateOfJourney: "2024-01-15",
        from: "New Delhi",
        to: "Mumbai Central",
        status: "Confirmed",
        boardingTime: "06:00",
        boardingStation: "New Delhi",
        totalFare: "2850",
        chartPreparedDate: "2024-01-14",
        passengers: [
          {
            name: "John Doe",
            age: 35,
            gender: "Male",
            seatNumber: "S1/25",
            coach: "B1"
          }
        ]
      };

      cache.set(cacheKey, mockData);
      return mockData;
    } catch (error) {
      logger.error('Error fetching PNR status:', error);
      throw error;
    }
  }

  async getStationDetails(code) {
    const cacheKey = getCacheKey('station', { code });
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      // Mock data - replace with actual API
      const mockData = {
        code: code,
        name: "New Delhi Railway Station",
        state: "Delhi",
        zone: "Northern Railway",
        division: "Delhi",
        category: "A1",
        platforms: "16",
        track: "Broad Gauge",
        amenities: ["WiFi", "Food Court", "Waiting Room", "ATM", "Parking"],
        trains: [
          {
            id: 1,
            number: "12345",
            name: "Rajdhani Express",
            type: "Superfast",
            arrivalTime: "06:00",
            departureTime: "06:00",
            from: "New Delhi",
            to: "Mumbai Central",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
          }
        ]
      };

      cache.set(cacheKey, mockData);
      return mockData;
    } catch (error) {
      logger.error('Error fetching station details:', error);
      throw error;
    }
  }

  async getSeatAvailability(trainNumber, from, to, date, trainClass) {
    const cacheKey = getCacheKey('seats', { trainNumber, from, to, date, trainClass });
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      // Mock data - replace with actual API
      const mockData = {
        trainNumber: trainNumber,
        seats: [
          {
            station: from,
            date: date,
            class: trainClass,
            status: "Available",
            available: "45"
          },
          {
            station: to,
            date: date,
            class: trainClass,
            status: "Waitlist",
            available: "WL/12"
          }
        ]
      };

      cache.set(cacheKey, mockData);
      return mockData;
    } catch (error) {
      logger.error('Error fetching seat availability:', error);
      throw error;
    }
  }
}

module.exports = new RailwayService();