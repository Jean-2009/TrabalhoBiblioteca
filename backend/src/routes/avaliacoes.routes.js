import { Router } from 'express';
import * as AvaliacoesController from '../controllers/avaliacoes.controller.js';

const router = Router();

router.get('/', AvaliacoesController.listarTodas);
router.get('/:id', AvaliacoesController.buscar);
router.put('/:id', AvaliacoesController.atualizar);
router.delete('/:id', AvaliacoesController.remover);

export default router;