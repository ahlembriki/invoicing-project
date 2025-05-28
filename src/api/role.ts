import { PagedResponse } from '@/types/response';
import axios from './axios';
import { CreateRoleDto, Role, ToastValidation, UpdateRoleDto } from '@/types';
import { ROLE_FILTER_ATTRIBUTES } from '@/constants/role.filter-attributes';
import { isAlphabeticOrSpace } from '@/utils/validations/string.validations';

const findPaginated = async (
  page: number = 1,
  size: number = 5,
  order: 'ASC' | 'DESC' = 'ASC',
  sortKey: string,
  search: string = '',
  relations: string[] = ['permissionsEntries', 'permissionsEntries.permission']
): Promise<PagedResponse<Role>> => {
  const filter = search
    ? Object.values(ROLE_FILTER_ATTRIBUTES)
        .map((key) => `${key}||$cont||${search}`)
        .join('||$or||')
    : '';
  const response = await axios.get<PagedResponse<Role>>(`public/role/list?filter=${filter}`, {
    params: {
      page,
      limit: size,
      sort: `${sortKey},${order}`,
      join: relations.join(',')
    }
  });
  return response.data;
};

const findAll = async (): Promise<Role[]> => {
  const response = await axios.get<Role[]>(`public/role/all`);
  return response.data;
};

const findById = async (id?: number): Promise<Role> => {
  const response = await axios.get<Role>(`public/role/${id}?join=permissionsEntries,permissionsEntries.permission`);
  return response.data;
};

const create = async (createRoleDto: CreateRoleDto): Promise<Role> => {
  const response = await axios.post<Role>('public/role', createRoleDto);
  return response.data;
};

const duplicate = async (id?: number): Promise<Role> => {
  const response = await axios.post<Role>(`public/role/duplicate/${id}`);
  return response.data;
};

const update = async (id?: number, updateRoleDto?: UpdateRoleDto): Promise<Role> => {
  const response = await axios.put<Role>(`public/role/${id}`, updateRoleDto);
  return response.data;
};

const remove = async (id?: number): Promise<void> => {
  await axios.delete(`public/role/${id}`);
};

const validate =  (role: any): ToastValidation => {
 if (!role.label) {
    return { message: 'api.role.required_label' }
  }
  if (role.label.length < 3) {
    return { message: 'api.role.min_label_length' }
  }
   if (!isAlphabeticOrSpace(role?.label)) {
    return { message: 'api.role.label_alpha' }
  }
    if (role.permissions.length ===0) {
    return { message: 'api.role.permissions_required' }
  }
  return { message: '' };
};

export const role = {
  findPaginated,
  findAll,
  findById,
  create,
  duplicate,
  update,
  remove,
  validate
};
