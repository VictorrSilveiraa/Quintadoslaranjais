import availabilityApi from '../server/availability-api.js';
export default (request, response) => availabilityApi.handle('availability', request, response);
