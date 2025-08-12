import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const mantras = await dataService.getContentByType('mantra');
    return {
      mantras
    };
  } catch (error) {
    console.error('Error loading mantras:', error);
    return {
      mantras: []
    };
  }
};
