// import { Injectable, InternalServerErrorException } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import axios from 'axios';

// @Injectable()
// export class RetellService {
//   constructor(private configService: ConfigService) {}

//   async startCall(toNumber: string) {
//     try {
//       const apiKey = this.configService.get<string>('RETELL_API_KEY');
//       const agentId = this.configService.get<string>('RETELL_AGENT_ID');
//       const fromNumber = this.configService.get<string>('RETELL_FROM_NUMBER');

//       console.log('ENV values:', { apiKey, agentId, fromNumber });

//       const url = 'https://api.retellai.com/create-batch-call';
//       const payload = {
//         from_number: fromNumber,
//         to_number: toNumber,
//         agent_id: agentId,
//       };
//       const headers = {
//         Authorization: `Bearer ${apiKey}`,
//         'Content-Type': 'application/json',
//       };

//       const response = await axios.post(url, payload, { headers });
//       return response.data;
//     } catch (error) {
//       console.error('❌ Retell API Error:', error);
//       throw new InternalServerErrorException('Failed to start call');
//     }
//   }
// }

// import { Injectable, InternalServerErrorException } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import axios from 'axios';

// @Injectable()
// export class RetellService {
//   constructor(private configService: ConfigService) {}

//   async startCall(toNumber: string) {
//     const apiKey = this.configService.get<string>('RETELL_API_KEY');
//     const agentId = this.configService.get<string>('RETELL_AGENT_ID');
//     const fromNumber = this.configService.get<string>('RETELL_FROM_NUMBER');

//     const url = 'https://api.retellai.com/create-batch-call'; // ✅ correct endpoint

//     // ✅ REQUIRED: "tasks" array
//     const payload = {
//       agent_id: agentId,
//       from_number: fromNumber,
//       tasks: [
//         {
//           to_number: toNumber,
//           metadata: {
//             name: 'GroPlus Call',
//             purpose: 'MJBizCon inquiry',
//           },
//         },
//       ],
//     };

//     const headers = {
//       Authorization: `Bearer ${apiKey}`,
//       'Content-Type': 'application/json',
//     };

//     try {
//       const response = await axios.post(url, payload, { headers });
//       return response.data;
//     } catch (error) {
//       console.error('❌ Retell API Error:', error);
//       throw new InternalServerErrorException(
//         error || 'Failed to initiate Retell call',
//       );
//     }
//   }
// }

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class RetellService {
  constructor(private configService: ConfigService) {}

  async startCall(toNumber: string) {
    const apiKey = this.configService.get<string>('RETELL_API_KEY');
    const agentId = this.configService.get<string>('RETELL_AGENT_ID');
    const fromNumber = this.configService.get<string>('RETELL_FROM_NUMBER');

    const url = 'https://api.retellai.com/create-batch-call';

    const payload = {
      agent_id: agentId,
      from_number: fromNumber,
      tasks: [
        {
          to_number: toNumber,
          metadata: {
            name: 'GroPlus Call',
            purpose: 'MJBizCon inquiry',
          },
        },
      ],
    };

    const headers = {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    };

    try {
      const response = await axios.post(url, payload, { headers });
      return response.data;
    } catch (error) {
      console.error('❌ Retell API Error:', error);
      throw new InternalServerErrorException(
        error || 'Failed to initiate Retell call',
      );
    }
  }

  // async startBatchCall(payload: any) {
  //   const apiKey = this.configService.get<string>('RETELL_API_KEY');
  //   const agentId = this.configService.get<string>('RETELL_AGENT_ID');

  //   const url = 'https://api.retellai.com/create-batch-call';

  //   const tasks = payload.recipients.map((r: any) => ({
  //     to_number: r.phoneNumber, // adjust based on your field name
  //     metadata: {
  //       name: r.name,
  //       batchName: payload.batchName,
  //     },
  //   }));

  //   const reqBody = {
  //     agent_id: agentId,
  //     from_number: payload.fromNumber.split(' ')[0], // extract number only
  //     tasks,
  //   };

  //   const headers = {
  //     Authorization: `Bearer ${apiKey}`,
  //     'Content-Type': 'application/json',
  //   };

  //   try {
  //     const response = await axios.post(url, reqBody, { headers });
  //     return { success: true, response: response.data };
  //   } catch (error) {
  //     console.error('❌ Retell batch call error:', error);
  //     throw new InternalServerErrorException('Failed to start batch call');
  //   }
  // }

  // ✅ NEW METHOD — save call logs & recordings

  async startBatchCall(payload: any) {
    const apiKey = this.configService.get<string>('RETELL_API_KEY');
    const url = 'https://api.retellai.com/create-batch-call';

    // ✅ Build tasks array using the same structure as your sample payload
    const tasks = payload.tasks.map((t: any) => ({
      to_number: t.to_number,
      ignore_e164_validation: t.ignore_e164_validation ?? false, // default to false
    }));

    // ✅ Construct request body
    const reqBody = {
      from_number: payload.fromNumber.split(' ')[0], // remove "(GroPlus)" part if present
      tasks,
    };

    const headers = {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    };

    try {
      console.log('📤 Sending to Retell:', JSON.stringify(reqBody, null, 2));
      const response = await axios.post(url, reqBody, { headers });
      console.log('✅ Retell batch call started:', response.data);
      return { success: true, response: response.data };
    } catch (error) {
      console.error('❌ Retell batch call error:', error);
      throw new InternalServerErrorException(error);
    }
  }

  async saveCallData(callData: any) {
    try {
      console.log('🗂 Saving call data...', callData);

      // extract relevant fields from webhook
      const { call_id, agent_id, customer_number, recording_url, transcript } =
        callData;

      // Example DB save logic (if using TypeORM or Prisma)
      // await this.prisma.callLog.create({
      //   data: {
      //     call_id,
      //     agent_id,
      //     customer_number,
      //     recording_url,
      //     transcript,
      //     status: 'completed',
      //   },
      // });

      return { success: true };
    } catch (error) {
      console.error('❌ Error saving call data:', error);
      throw new InternalServerErrorException('Failed to save call data');
    }
  }
}
