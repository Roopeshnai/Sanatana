import { dataService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const pujaGuides = await dataService.getContentByType('puja');
    return {
      pujaGuides
    };
  } catch (error) {
    console.error('Error loading puja guides:', error);
    return {
      pujaGuides: []
    };
  }
};
