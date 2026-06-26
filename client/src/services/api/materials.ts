import { api } from "@/services/axiosInstance";
import type { Material } from "@/types";

export const materialsApi = {
  getMaterials: async (): Promise<Material[]> => {
    const response = await api.get<{ success: boolean; materials: Material[] }>("/materials");
    return response.data.materials;
  },

  getMaterial: async (id: number): Promise<Material> => {
    const response = await api.get<{ success: boolean; material: Material }>(`/materials/${id}`);
    return response.data.material;
  },

  createMaterial: async (material: Partial<Material>) => {
    const response = await api.post<{ success: boolean; material: Material }>("/materials", material);
    return response.data.material;
  },

  updateMaterial: async (id: number, material: Partial<Material>) => {
    const response = await api.put<{ success: boolean; material: Material }>(`/materials/${id}`, material);
    return response.data.material;
  },

  deleteMaterial: async (id: number) => {
    const response = await api.delete<{ success: boolean }>(`/materials/${id}`);
    return response.data;
  },
};
