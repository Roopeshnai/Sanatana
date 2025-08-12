import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const bhajans = await dataService.getContentByType('bhajan');
    return {
      bhajans
    };
  } catch (error) {
    console.error('Error loading bhajans:', error);
    return {
      bhajans: []
    };
  }
};
