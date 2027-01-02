import subtasks from "../models/Question.js";

class SubtaskController {
  static listQuestions = async (req, res) => {
    try {
      const result = await subtasks.find(req.query)
        .populate('options');
      res.status(200).json(result);
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static listQuestionById = async (req, res) => {
    try {
      const result = await subtasks.findById(req.params.id)
        .populate('options');
      res.status(200).send(result);
    } catch (err) {
      res.status(400).send({message: `${err.message} - Id not not localized.`});
    }
  }

  static createQuestion = async (req, res) => {
    const question = new subtasks(req.body);

    try {
      await question.save();
      res.status(201).send(question.toJSON());
    } catch (err) {
      res.status(500).send({message: `${err.message} - faild to create question.`});
    }
  }

  static updateQuestion = async (req, res) => {
    try {
      await subtasks.findByIdAndUpdate(req.params.id, {$set: req.body});
      res.status(200).send({message: 'Question updated successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static deleteQuestion = async (req, res) => {
    try {
      await subtasks.findByIdAndDelete(req.params.id);
      res.status(200).send({message: 'Question deleted successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }
}

export default SubtaskController
