import availabilityApi from '../availability-api.js';
export default (request, response) => availabilityApi.handle('blockedDates', request, response);
