import { clipFields } from 'documents/clip';
import { collectionFields } from 'documents/collection';
import { modelFields } from 'documents/model';
import { sceneFields } from 'documents/scene';

export type Domain =
  | keyof Pick<typeof clipFields, 'clip'>
  | keyof Pick<typeof collectionFields, 'collection'>
  | keyof Pick<typeof modelFields, 'model'>
  | keyof Pick<typeof sceneFields, 'scene'>;

export type SubDomain =
  | keyof Omit<typeof clipFields, 'clip'>
  | keyof Omit<typeof collectionFields, 'collection'>
  | keyof Omit<typeof modelFields, 'model'>
  | keyof Omit<typeof sceneFields, 'scene'>;

export function collateFields(domain: Domain | SubDomain): string[] {
  const fieldsDict = {
    ...clipFields,
    ...collectionFields,
    ...modelFields,
    ...sceneFields,
  };
  return fieldsDict[domain];
}
