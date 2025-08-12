import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const scriptures = await dataService.getContentByType('scripture');
    return {
      scriptures
    };
  } catch (error) {
    console.error('Error loading scriptures:', error);
    return {
      scriptures: []
    };
  }
};
