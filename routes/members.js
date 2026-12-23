const express = require('express');
const Member = require('../models/Member');
const Issue = require('../models/Issue');
const explainError = require('../explain-error');

const router = express.Router();

const memberFields = ({ name, email, phone }) => ({ name, email, phone });

// form: values to show in the open form, or null to keep it closed.
async function showMembers(res, form, err) {
  const { status, message } = err ? explainError(err) : { status: 200, message: null };
  if (status >= 500) throw err;

  const [members, active] = await Promise.all([
    Member.find().sort('name'),
    Issue.find({ returnedAt: null }).populate('book'),
  ]);
  const loans = Object.groupBy(active, (issue) => issue.member);
  res.status(status).render('members', { title: 'Members', members, loans, form, error: message });
}

router.get('/', (req, res) => showMembers(res, null));

router.post('/', async (req, res) => {
  const fields = memberFields(req.body);
  try {
    const member = await Member.create(fields);
    res.redirect(`/members#member-${member.id}`);
  } catch (err) {
    await showMembers(res, fields, err);
  }
});

router.get('/:id/edit', async (req, res) => {
  const member = await Member.findById(req.params.id);
  if (!member) return res.redirect('/members');
  await showMembers(res, member);
});

router.post('/:id', async (req, res) => {
  const fields = memberFields(req.body);
  try {
    await new Member(fields).validate();
    await Member.findByIdAndUpdate(req.params.id, fields);
    res.redirect(`/members#member-${req.params.id}`);
  } catch (err) {
    await showMembers(res, { ...fields, id: req.params.id }, err);
  }
});

router.post('/:id/delete', async (req, res) => {
  if (await Issue.exists({ member: req.params.id, returnedAt: null })) {
    return res.status(409).render('error', {
      title: 'Member not deleted',
      message: 'This member still has books to return.',
    });
  }
  await Member.findByIdAndDelete(req.params.id);
  res.redirect('/members');
});

module.exports = router;
