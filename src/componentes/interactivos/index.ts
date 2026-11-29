import type { ComponentType } from 'react';
import { CicloFetchExecute } from './ciclo-fetch-execute/CicloFetchExecute';
import { CompuertasLogicas } from './compuertas-logicas/CompuertasLogicas';
import { Computadora3D } from './computadora-3d/Computadora3D';
import { SimuladorCache } from './simulador-cache/SimuladorCache';
import { SumadorAlu } from './sumador-alu/SumadorAlu';

export {
  CicloFetchExecute,
  CompuertasLogicas,
  Computadora3D,
  SimuladorCache,
  SumadorAlu,
};

export const INTERACTIVOS_FP27: Record<string, ComponentType> = {
  'compuertas-logicas': CompuertasLogicas,
  'sumador-alu': SumadorAlu,
  'ciclo-fetch-execute': CicloFetchExecute,
  'simulador-cache': SimuladorCache,
  'computadora-3d': Computadora3D,
};
