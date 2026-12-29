import api from "../../../services/api/axios";

export const getDispatches = async () => {
  const response = await api.get("/dispatch");
  return response.data;
};

export const getDispatchById = async (id: string) => {
  const response = await api.get(`/dispatch/${id}`);
  return response.data;
};

export const createDispatch = async (data: any) => {
  const response = await api.post("/dispatch", data);
  return response.data;
};

export const updateDispatch = async (id: string, data: any) => {
  const response = await api.put(`/dispatch/${id}`, data);
  return response.data;
};

export const getDispatchBalanceForItem = async (
  productionId: string,
  productionItemId: string,
) => {
  const response = await api.get(
    `/dispatch/production/${productionId}/item/${productionItemId}/balance`,
  );
  return response.data;
};

export const getDispatchesByProductionItem = async (
  productionId: string,
  productionItemId: string,
) => {
  const response = await api.get(
    `/dispatch/production/${productionId}/item/${productionItemId}/history`,
  );
  return response.data;
};


export const uploadDispatchCartonPhotos = async (files: File[]) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("photos", file);
  });

  const response = await api.post(
    "/dispatch/upload-carton-photos",
    formData,
  );

  return response.data.paths as string[];
};

export const uploadDispatchChallanPhoto = async (file: File) => {
  const formData = new FormData();
  formData.append("photo", file);

  const response = await api.post(
    "/dispatch/upload-challan-photo",
    formData,
  );

  return response.data.path as string;
};


export const getDispatchFile = async (storagePath: string) => {
  const response = await api.get("/dispatch/file", {
    params: { path: storagePath },
    responseType: "blob",
  });

  return URL.createObjectURL(response.data);
};

