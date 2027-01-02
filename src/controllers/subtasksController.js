import subtasks from "../models/SubTask.js";

class SubtaskController {
  static questionsPopulate = {
    path: 'questions',
    populate: {
      path: 'options',
      model: 'options'
    }
  }

  static listSubTasks = async (req, res) => {
    try {
      const result = await subtasks.find(req.query)
        .populate(this.questionsPopulate);
      res.status(200).json(result);
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static listSubTaskById = async (req, res) => {
    try {
      const result = await subtasks.findById(req.params.id)
        .populate(this.questionsPopulate);
      res.status(200).send(result);
    } catch (err) {
      res.status(400).send({message: `${err.message} - Id not not localized.`});
    }
  }

  static createSubTask = async (req, res) => {
    const subTask = new subtasks(req.body);

    try {
      await subTask.save();
      res.status(201).send(subTask.toJSON());
    } catch (err) {
      res.status(500).send({message: `${err.message} - faild to create subTask.`});
    }
  }

  static updateSubTask = async (req, res) => {
    try {
      await subtasks.findByIdAndUpdate(req.params.id, {$set: req.body});
      res.status(200).send({message: 'SubTask updated successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static deleteSubTask = async (req, res) => {
    try {
      await subtasks.findByIdAndDelete(req.params.id);
      res.status(200).send({message: 'SubTask deleted successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }
}

export default SubtaskController
