const express = require('express')
const router = express.Router()

const { protect } = require('../middleware/authMiddleware')
const { authorize } = require('../middleware/roleMiddleware')
const {
  listTeams,
  createTeam,
  appointManager,
  addMembers,
  removeMember,
  deleteTeam,
} = require('../controllers/teamController')

router.use(protect)

// All signed-in users can see only the teams permitted by their role.
router.get('/', listTeams)

// Only Admin can create teams, appoint Managers, or delete teams.
router.post('/', authorize('Admin'), createTeam)
router.put('/:teamId/manager', authorize('Admin'), appointManager)
router.delete('/:teamId', authorize('Admin'), deleteTeam)

// Admin and the assigned Manager can manage team membership.
router.post('/:teamId/members', authorize('Admin', 'Manager'), addMembers)
router.delete('/:teamId/members/:memberId', authorize('Admin', 'Manager'), removeMember)

module.exports = router
