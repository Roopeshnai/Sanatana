import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const festivals = await dataService.getContentByType('event');
    return {
      festivals
    };
  } catch (error) {
    console.error('Error loading festivals:', error);
    return {
      festivals: []
    };
  }
};
