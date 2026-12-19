"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serviceController = void 0;
const data_source_1 = require("../config/data-source");
const Service_1 = require("../entities/Service");
const api_1 = require("../utils/api");
const slug_1 = require("../utils/slug");
const repo = () => data_source_1.AppDataSource.getRepository(Service_1.Service);
const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const uniqueSlug = async (name, ignoreId) => {
    const base = (0, slug_1.slugify)(name);
    let candidate = base;
    let n = 2;
    // eslint-disable-next-line no-constant-condition
    while (true) {
        const existing = await repo().findOne({ where: { slug: candidate } });
        if (!existing || existing.id === ignoreId)
            return candidate;
        candidate = `${base}-${n++}`;
    }
};
exports.serviceController = {
    getAll: async (req, res) => {
        const active = req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined;
        (0, api_1.sendSuccess)(res, await repo().find({ where: active === undefined ? {} : { isActive: active }, order: { name: 'ASC' } }));
    },
    getOne: async (req, res) => {
        const idOrSlug = req.params.id;
        const service = isUuid(idOrSlug)
            ? await repo().findOne({ where: { id: idOrSlug } })
            : await repo().findOne({ where: { slug: idOrSlug } });
        if (!service)
            throw new api_1.AppError(404, 'Service not found');
        (0, api_1.sendSuccess)(res, service);
    },
    create: async (req, res) => {
        const exists = await repo().findOne({ where: { name: req.body.name } });
        if (exists)
            throw new api_1.AppError(409, 'A service with this name already exists');
        const slug = await uniqueSlug(req.body.name);
        const service = repo().create({ ...req.body, slug, price: Number(req.body.price) });
        (0, api_1.sendSuccess)(res, await repo().save(service), 'Service created', 201);
    },
    update: async (req, res) => {
        const service = await repo().findOne({ where: { id: req.params.id } });
        if (!service)
            throw new api_1.AppError(404, 'Service not found');
        if (req.body.name && req.body.name !== service.name) {
            const nameExists = await repo().findOne({ where: { name: req.body.name } });
            if (nameExists && nameExists.id !== service.id)
                throw new api_1.AppError(409, 'A service with this name already exists');
            service.slug = await uniqueSlug(req.body.name, service.id);
        }
        Object.assign(service, req.body, { price: req.body.price !== undefined ? Number(req.body.price) : service.price });
        (0, api_1.sendSuccess)(res, await repo().save(service), 'Service updated');
    },
    remove: async (req, res) => {
        const result = await repo().delete(req.params.id);
        if (!result.affected)
            throw new api_1.AppError(404, 'Service not found');
        (0, api_1.sendSuccess)(res, { id: req.params.id }, 'Service deleted');
    },
};
