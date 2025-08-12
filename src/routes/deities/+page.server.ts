import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const deities = await dataService.getContentByType('deity');
    return {
      deities
    };
  } catch (error) {
    console.error('Error loading deities:', error);
    return {
      deities: []
    };
  }
};
