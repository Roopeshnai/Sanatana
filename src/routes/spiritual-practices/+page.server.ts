import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const practices = await dataService.getContentByType('practice');
    return {
      practices
    };
  } catch (error) {
    console.error('Error loading spiritual practices:', error);
    return {
      practices: []
    };
  }
};
