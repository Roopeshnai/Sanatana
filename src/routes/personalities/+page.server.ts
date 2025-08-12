import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const personalities = await dataService.getContentByType('personality');
    return {
      personalities
    };
  } catch (error) {
    console.error('Error loading personalities:', error);
    return {
      personalities: []
    };
  }
};
