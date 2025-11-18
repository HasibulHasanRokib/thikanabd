// types/postal.ts
import { Division, District, Upazilla, PostOffice } from "@prisma/client";

export interface DivisionWithRelations extends Division {
  districts: DistrictWithRelations[];
}

export interface DistrictWithRelations extends District {
  upazillas: UpazillaWithRelations[];
}

export interface UpazillaWithRelations extends Upazilla {
  postOffices: Pick<PostOffice, "name" | "postCode">[];
}

export interface PostalPaginatedResponse {
  data: DivisionWithRelations[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    hasNext: boolean;
    hasPrev: boolean;
    pageSize: number;
  };
}
