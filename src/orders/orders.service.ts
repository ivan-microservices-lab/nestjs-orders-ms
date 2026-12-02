import { HttpStatus, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { envs } from '../config';
import { RpcException } from '@nestjs/microservices';
import { OrderPaginationDto } from './dto/order.pagination.dto';
import { ChangeStatusDto } from './dto/change-status.dto';


@Injectable()
export class OrdersService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger('ORDER SERVICE');

  constructor(
  ) {
    const adapter = new PrismaPg({
      connectionString: envs.databaseUrl,
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Connected');
  }

  async create(createOrderDto: CreateOrderDto) {
    return await this.order.create({data: createOrderDto});
  }

  async findAll(orderPaginationDto: OrderPaginationDto){ 
    const { page, limit, status } = orderPaginationDto;
    const where = status ? { status } : {};

    const [totalItems, data] = await Promise.all([
      this.order.count({ where }),
      this.order.findMany({
        where,
        skip: (page! - 1) * limit!,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      
      metadata: {
        page,
        totalItems,
        lastPage: Math.ceil(totalItems / limit!),
      },
      data,
    };
  }

  async findOne(id: string) {
    const order = await this.order.findUnique({ where: { id: id } });

    if(!order){
      throw new RpcException({
        message: 'Order not found',
        status: HttpStatus.NOT_FOUND
      });
    }

    return order;
  }


  async changeOrderStatus(changeStatusDto: ChangeStatusDto){
    const {id, status} = changeStatusDto;

    const order = await this.findOne(id);

    if(order.status === status){
      return order;
    }

    return this.order.update({
      where: {id: id},
      data: { status: status}
    });
  }

}
