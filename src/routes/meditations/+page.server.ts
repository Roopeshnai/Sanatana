import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const meditations = await dataService.getContentByType('meditation');
    return {
      meditations
    };
  } catch (error) {
    console.error('Error loading meditations:', error);
    return {
      meditations: []
    };
  }
};
