import {
  BaseRecord,
  DataProvider,
  GetListParams,
  GetListResponse,
  CrudFilter,
} from "@refinedev/core";
import { mockSubjects } from "../constants/mockSubjects"; // Import your mock data

export const dataProvider: DataProvider = {
  getList: async <TData extends BaseRecord = BaseRecord>({
                                                           resource,
                                                           pagination,
                                                           filters,
                                                           sorters,
                                                         }: GetListParams): Promise<GetListResponse<TData>> => {
    if (resource === "subjects") {
      let data = [...mockSubjects];

      // =======================
      // FILTERS
      // =======================
      if (filters) {
        filters.forEach((filter) => {
          if ("field" in filter && "operator" in filter) {
            const f = filter as CrudFilter;

            switch (f.operator) {
              case "eq":
                data = data.filter((item) => (item as any)[f.field] === f.value);
                break;

              case "ne":
                data = data.filter((item) => (item as any)[f.field] !== f.value);
                break;

              case "contains":
                data = data.filter((item) =>
                    String((item as any)[f.field])
                        .toLowerCase()
                        .includes(String(f.value).toLowerCase())
                );
                break;

              case "in":
                if (Array.isArray(f.value)) {
                  data = data.filter((item) => f.value.includes((item as any)[f.field]));
                }
                break;

              default:
                break;
            }
          }
        });
      }

      // =======================
      // SORTERS
      // =======================
      if (sorters?.length) {
        data.sort((a, b) => {
          for (const sorter of sorters) {
            const aValue = (a as any)[sorter.field];
            const bValue = (b as any)[sorter.field];

            if (aValue === undefined || bValue === undefined) continue;

            let comparison = 0;
            if (typeof aValue === "string" && typeof bValue === "string") {
              comparison = aValue.localeCompare(bValue);
            } else if (typeof aValue === "number" && typeof bValue === "number") {
              comparison = aValue - bValue;
            }

            if (sorter.order === "desc") comparison *= -1;
            if (comparison !== 0) return comparison;
          }
          return 0;
        });
      }

      // =======================
      // PAGINATION
      // =======================
      const total = data.length;

      const current = pagination?.currentPage ?? 1; // defaults to page 1
      const pageSize = pagination?.pageSize ?? 10; // defaults to 10 per page

      const start = (current - 1) * pageSize;
      const end = start + pageSize;
      const paginatedData = data.slice(start, end);

      return {
        data: paginatedData as unknown as TData[],
        total,
      };

    }

    // Default empty for other resources
    return {
      data: [] as TData[],
      total: 0,
    };
  },

  // =======================
  // MOCKED SINGLE ITEM
  // =======================
  getOne: async <TData extends BaseRecord = BaseRecord>({ id }: { id: string | number }): Promise<TData> => {
    const item = mockSubjects.find((s) => s.id === id);
    if (!item) throw new Error("Item not found in mockSubjects");
    return item as unknown as TData;

  },

  // =======================
  // MOCKED CREATE
  // =======================
  create: async <TData extends BaseRecord = BaseRecord>({ resource, variables }: { resource: string; variables: any }): Promise<{ data: TData }> => {
    const newItem = { id: Date.now(), ...variables };
    if (resource === "subjects") {
      mockSubjects.push(newItem);
    }
    return { data: newItem as TData };
  },

  // =======================
  // MOCKED UPDATE
  // =======================
  update: async <TData extends BaseRecord = BaseRecord>({ resource, id, variables }: { resource: string; id: string | number; variables: any }): Promise<{ data: TData }> => {
    if (resource === "subjects") {
      const index = mockSubjects.findIndex((s) => s.id === id);
      if (index === -1) throw new Error("Item not found");
      mockSubjects[index] = { ...mockSubjects[index], ...variables };
      return { data: mockSubjects[index] as unknown as TData };

    }
    throw new Error("Resource not found");
  },

  // =======================
  // MOCKED DELETE
  // =======================
  deleteOne: async <TData extends BaseRecord = BaseRecord>({ resource, id }: { resource: string; id: string | number }): Promise<{ data: TData }> => {
    if (resource === "subjects") {
      const index = mockSubjects.findIndex((s) => s.id === id);
      if (index === -1) throw new Error("Item not found");
      const deleted = mockSubjects.splice(index, 1)[0];
      return { data: deleted as unknown as TData };

    }
    throw new Error("Resource not found");
  },

  getApiUrl: () => "",
};
